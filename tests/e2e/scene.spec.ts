import { expect, test } from "@playwright/test";

test("3D canvas mounts behind the content without console errors", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");
  if (isMobile) await page.mouse.wheel(0, 200);
  const canvas = page.locator('[aria-hidden="true"] canvas');
  await expect(canvas).toHaveCount(1, { timeout: 8000 });
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test("content is visible before the 3D chunk loads", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toBeVisible();
});

test("without WebGL a static fallback shows and the site still works", async ({ page }) => {
  await page.addInitScript(() => {
    type GetContext = (this: HTMLCanvasElement, type: string, ...rest: unknown[]) => unknown;
    const proto = HTMLCanvasElement.prototype as unknown as { getContext: GetContext };
    const original = proto.getContext;
    proto.getContext = function (type, ...rest) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...rest);
    };
  });
  await page.goto("/");
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(3500); // past the boot decision on every device class
  await expect(page.getByTestId("scene-fallback")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeEnabled();
});

test("nothing opaque covers the 3D layer (body is transparent)", async ({ page }) => {
  await page.goto("/");
  const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bodyBg).toBe("rgba(0, 0, 0, 0)");
  const mainBg = await page.evaluate(() => getComputedStyle(document.getElementById("main")!).backgroundColor);
  expect(mainBg).toBe("rgba(0, 0, 0, 0)");
});

test("post-processing is off on phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone policy");
  await page.goto("/?debug");
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __scene?: { effects?: boolean } }).__scene?.effects), {
      timeout: 8000,
    })
    .toBe(false);
});

test("static constellation shows immediately, before the 3D boots", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("scene-fallback")).toBeVisible({ timeout: 1000 });
});

test("on phones the 3D waits for the first interaction", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone policy");
  await page.goto("/");
  await page.waitForTimeout(3000);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.mouse.wheel(0, 300);
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 8000 });
});

async function expectSiteStillWorks(page: import("@playwright/test").Page) {
  await expect(page.getByTestId("scene-fallback")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeAttached();
  await expect(page.getByText(/application error/i)).toHaveCount(0);
}

test("WebGL 1 only (no WebGL 2): falls back instead of crashing", async ({ page }) => {
  await page.addInitScript(() => {
    type GetContext = (this: HTMLCanvasElement, type: string, ...rest: unknown[]) => unknown;
    const proto = HTMLCanvasElement.prototype as unknown as { getContext: GetContext };
    const original = proto.getContext;
    proto.getContext = function (type, ...rest) {
      if (type === "webgl2") return null;
      return original.call(this, type, ...rest);
    };
  });
  await page.goto("/");
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(3500);
  await expectSiteStillWorks(page);
});

test("3D code failing to download: falls back instead of crashing", async ({ page }) => {
  let afterLoad = false;
  await page.route("**/_next/static/**/*.js", (route) => (afterLoad ? route.abort() : route.continue()));
  await page.goto("/");
  afterLoad = true;
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(3500);
  await expectSiteStillWorks(page);
});

test("losing the GPU context mid-visit: falls back", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.mouse.wheel(0, 100);
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 8000 });
  await page.evaluate(() => {
    const gl = document.querySelector("canvas")!.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expectSiteStillWorks(page);
});

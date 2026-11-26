import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test("reduced motion: h1 shows the final text immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText(site.person.name);
  await page.waitForTimeout(150);
  await expect(page.locator("h1")).toHaveText(site.person.name);
});

test("decoding headings keep an accessible label", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveAttribute("aria-label", site.person.name);
  await expect(page.locator("#services h2")).toHaveAttribute("aria-label", site.sections.services.title);
});

test("h1 decodes to the real name", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText(site.person.name, { timeout: 3000 });
});

type SceneDebug = { t: number; chapter: string; reducedMotion: boolean; antaraProgress: number };
const sceneState = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __scene?: SceneDebug }).__scene ?? null);

test("clicking the Contact nav link lands the scene on the contact chapter", async ({ page, isMobile }) => {
  await page.goto("/?debug");
  await expect.poll(() => sceneState(page)).not.toBeNull();
  if (isMobile) await page.getByRole("button", { name: site.ui.menu }).click();
  await page.locator('header nav a[href="#contact"]').click();
  await expect.poll(async () => (await sceneState(page))?.chapter, { timeout: 5000 }).toBe("contact");
});

test("fast scrolling to the bottom and back returns to the hero chapter", async ({ page }) => {
  await page.goto("/?debug");
  await expect.poll(() => sceneState(page)).not.toBeNull();
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 2500);
  await expect.poll(async () => (await sceneState(page))?.chapter, { timeout: 5000 }).toBe("contact");
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -2500);
  await expect.poll(async () => (await sceneState(page))?.chapter, { timeout: 5000 }).toBe("hero");
});

test("reduced motion is reported to the scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?debug");
  await expect.poll(async () => (await sceneState(page))?.reducedMotion).toBe(true);
});

type StoryDebug = { antaraProgress: number; antaraPhase: string };
const story = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __scene?: StoryDebug }).__scene ?? null);

test("ANTARA story resets to idle after scrolling through and back to the top", async ({ page }) => {
  await page.goto("/?debug");
  await expect.poll(() => story(page)).not.toBeNull();
  await page.evaluate(() => {
    const el = document.getElementById("antara")!;
    window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.55);
  });
  await expect.poll(async () => (await story(page))?.antaraPhase, { timeout: 5000 }).not.toBe("idle");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(async () => (await story(page))?.antaraProgress, { timeout: 5000 }).toBe(0);
  await expect.poll(async () => (await story(page))?.antaraPhase).toBe("idle");
});

test("ANTARA stage HUD shows the current phase label (desktop)", async ({ page, isMobile }) => {
  test.skip(isMobile, "stage is desktop-only");
  await page.goto("/?debug");
  await page.evaluate(() => {
    const el = document.getElementById("antara")!;
    window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.55);
  });
  const phase = await expect
    .poll(async () => (await story(page))?.antaraPhase, { timeout: 5000 })
    .not.toBe("idle")
    .then(() => story(page));
  const labels = site.antaraPhases as Record<string, string>;
  await expect(page.locator("[data-antara-phase]")).toHaveText(labels[phase!.antaraPhase], { timeout: 3000 });
});

test("hovering a skill chip highlights its 3D node", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover is a pointer-device feature");
  await page.goto("/?debug");
  await page.locator('#skills [data-skill="TypeScript"]').hover();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __scene?: { hoveredSkill: string | null } }).__scene?.hoveredSkill))
    .toBe("TypeScript");
  await page.mouse.move(5, 5);
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __scene?: { hoveredSkill: string | null } }).__scene?.hoveredSkill))
    .toBeNull();
});

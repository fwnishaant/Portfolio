import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("title and description", async ({ page }) => {
  await expect(page).toHaveTitle("Nishant Tubnani — AI Engineer");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description?.length ?? 0).toBeGreaterThan(50);
});

test("Open Graph and Twitter cards", async ({ page }) => {
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Nishant Tubnani/);
  const ogImage = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  expect(ogImage).toMatch(/^https:\/\/.+opengraph-image/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
});

test("JSON-LD Person schema", async ({ page }) => {
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw ?? "{}");
  expect(data["@type"]).toBe("Person");
  expect(data.name).toBe(site.person.name);
  expect(data.sameAs).toContain(site.person.linkedin);
  expect(data.sameAs).toContain(site.person.github);
  expect(JSON.stringify(data)).not.toMatch(/\+91|\b\d{10}\b|\d{5}[\s-]?\d{5}/);
});

test("sitemap, robots and OG image are served", async ({ request }) => {
  for (const path of ["/sitemap.xml", "/robots.txt", "/opengraph-image.png"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
  }
});

test("og:image is served as a PNG", async ({ page, request }) => {
  const url = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  const path = new URL(url!).pathname;
  const res = await request.get(path);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^image\/png/);
});

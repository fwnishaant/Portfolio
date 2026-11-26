import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("skills shows every group and item", async ({ page }) => {
  const s = page.locator("#skills");
  for (const g of site.skills) {
    await expect(s.getByRole("heading", { name: g.group, exact: true })).toBeAttached();
    for (const item of g.items) {
      await expect(s.getByText(item, { exact: true }).first()).toBeAttached();
    }
  }
});

test("proof shows achievements, certifications and education", async ({ page }) => {
  const s = page.locator("#proof");
  await expect(s).toContainText("200+");
  await expect(s).toContainText("Odoo Hackathon");
  for (const c of site.certifications) await expect(s).toContainText(c.name);
  await expect(s).toContainText("Parul University");
});

test("contact has email, LinkedIn and GitHub links", async ({ page }) => {
  const s = page.locator("#contact");
  await expect(s.locator('a[href="mailto:nishanttubnani@gmail.com"]').first()).toBeAttached();
  await expect(s.locator(`a[href="${site.person.linkedin}"]`)).toBeAttached();
  await expect(s.locator(`a[href="${site.person.github}"]`)).toBeAttached();
});

test("resume download links to a PDF that is served", async ({ page, request }) => {
  const link = page.locator("#contact").getByRole("link", { name: site.ui.downloadResume });
  await expect(link).toHaveAttribute("href", "/Nishant-Tubnani-Resume.pdf");
  const res = await request.get("/Nishant-Tubnani-Resume.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^application\/pdf/);
});

test("no phone number on the page", async ({ page }) => {
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\+91|\b\d{10}\b|\d{5}[\s-]?\d{5}/);
});

test("copy email button announces Copied", async ({ page, browserName, context }) => {
  test.skip(browserName !== "chromium", "clipboard permission is chromium-only in Playwright");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#contact").getByRole("button", { name: site.ui.copyEmail }).click();
  await expect(page.locator("#contact [aria-live=polite]")).toHaveText(site.ui.copied);
});

test("no horizontal overflow at 390, 768 and 1440", async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `width ${width}`).toBeLessThanOrEqual(0);
  }
});

import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test.describe("page shell", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("first Tab focuses the skip link to #main", async ({ page }) => {
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText(site.ui.skip);
    await expect(focused).toHaveAttribute("href", "#main");
  });

  test("nav has a link for every chapter", async ({ page }) => {
    for (const item of site.nav) {
      const link = page.locator(`header nav a[href="#${item.id}"]`, { hasText: item.label });
      await expect(link).toHaveCount(1);
    }
  });

  test("Hire me points to #contact and is visible without scrolling", async ({ page }) => {
    const hire = page.locator("header").getByRole("link", { name: site.hireLabel });
    await expect(hire).toHaveAttribute("href", "#contact");
    await expect(hire).toBeInViewport();
  });

  test("every chapter section exists", async ({ page }) => {
    for (const id of ["hero", "services", "antara", "medflow", "skills", "proof", "contact"]) {
      await expect(page.locator(`section#${id}[data-chapter="${id}"]`)).toHaveCount(1);
    }
  });

  test("no horizontal overflow", async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("footer shows copyright", async ({ page }) => {
    await expect(page.locator("footer")).toContainText(
      `© ${new Date().getFullYear()} ${site.person.name}`,
    );
  });
});

test("mobile menu toggles the nav links", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  const button = page.getByRole("button", { name: site.ui.menu });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator('header nav a[href="#skills"]')).toBeVisible();
  await page.locator('header nav a[href="#skills"]').click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

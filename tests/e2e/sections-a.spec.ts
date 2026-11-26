import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("hero shows name, headline and CTAs", async ({ page }) => {
  const hero = page.locator("#hero");
  await expect(hero.locator("h1")).toHaveAccessibleName(site.person.name);
  await expect(hero).toContainText(site.person.headline);
  await expect(hero.getByRole("link", { name: site.ui.seeWork })).toHaveAttribute("href", "#antara");
  await expect(hero.getByRole("link", { name: site.hireLabel })).toHaveAttribute("href", "#contact");
});

test("services lists four cards", async ({ page }) => {
  const titles = page.locator("#services h3");
  await expect(titles).toHaveText(site.services.map((s) => s.title));
});

test("ANTARA lists the agents, context and repo link", async ({ page }) => {
  const s = page.locator("#antara");
  for (const agent of site.projects.antara.agents) {
    await expect(s.getByText(agent.name, { exact: true })).toBeAttached();
  }
  await expect(s).toContainText("Razorpay AI Builder Internship 2026");
  const repo = s.getByRole("link", { name: site.ui.viewCode });
  await expect(repo).toHaveAttribute("href", "https://github.com/fwnishaant/Antara");
  await expect(repo).toHaveAttribute("target", "_blank");
});

test("ANTARA has no live demo link while liveUrl is null", async ({ page }) => {
  await expect(page.locator("#antara").getByRole("link", { name: /live demo/i })).toHaveCount(0);
});

test("MedFlow links to its repo", async ({ page }) => {
  await expect(
    page.locator("#medflow").getByRole("link", { name: site.ui.viewCode }),
  ).toHaveAttribute("href", "https://github.com/fwnishaant/Medflow");
});

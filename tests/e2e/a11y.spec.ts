import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test("no WCAG 2 A/AA violations across every section", async ({ page }) => {
  await page.goto("/");
  for (const id of ["hero", "services", "antara", "medflow", "skills", "proof", "contact"]) {
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} — ${v.nodes[0]?.target}`);
  expect(summary).toEqual([]);
});

test("keyboard reaches nav, CTAs and the copy-email button with a visible focus ring", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop keyboard flow");
  await page.goto("/");
  const wanted = [
    ...site.nav.map((n) => `nav:${n.id}`),
    "cta:seeWork",
    "copy",
  ];
  const seen = new Set<string>();
  for (let i = 0; i < 80 && seen.size < wanted.length; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        href: el.getAttribute("href"),
        text: el.textContent?.trim() ?? "",
        inNav: !!el.closest("header nav"),
        outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0,
      };
    });
    if (!info) continue;
    expect(info.outline, `focus ring on "${info.text}"`).toBe(true);
    if (info.inNav && info.href?.startsWith("#")) seen.add(`nav:${info.href.slice(1)}`);
    if (info.text === site.ui.seeWork) seen.add("cta:seeWork");
    if (info.text === site.ui.copyEmail) seen.add("copy");
  }
  expect([...seen].sort()).toEqual([...wanted].sort());
});

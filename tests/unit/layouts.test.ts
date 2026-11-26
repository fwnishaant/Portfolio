import { describe, expect, test } from "vitest";
import { servicesLit, skillLayout } from "@/lib/layouts";
import { site } from "@/content/site";

describe("servicesLit", () => {
  test("none lit in the hero", () => expect(servicesLit(0)).toBe(0));
  test("all four lit once the services chapter is fully reached", () => expect(servicesLit(1)).toBe(4));
  test("stays lit afterwards", () => expect(servicesLit(3)).toBe(4));
  test("lights progressively on the way in", () => {
    expect(servicesLit(0.5)).toBeGreaterThan(0);
    expect(servicesLit(0.5)).toBeLessThan(4);
  });
  test("never exceeds the service count", () => expect(servicesLit(99, 4)).toBe(4));
});

describe("skillLayout", () => {
  const layout = skillLayout(site.skills);
  const total = site.skills.reduce((n, g) => n + g.items.length, 0);
  test("one node per skill item", () => expect(layout.nodes).toHaveLength(total));
  test("one hub per group", () => expect(layout.hubs).toHaveLength(site.skills.length));
  test("every node belongs to a real hub", () =>
    layout.nodes.forEach((n) => expect(n.hub).toBeLessThan(layout.hubs.length)));
  test("deterministic", () => expect(skillLayout(site.skills)).toEqual(layout));
  test("fits inside a radius of 7 units", () =>
    layout.nodes.forEach((n) => expect(Math.hypot(...n.position)).toBeLessThanOrEqual(7)));
  test("node names match the content", () =>
    expect(layout.nodes.map((n) => n.name)).toEqual(site.skills.flatMap((g) => g.items)));
});

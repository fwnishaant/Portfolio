import type { Vec3 } from "./camera";

/** How many of the service satellites are lit at camera chapter position `t` (services = 1). */
export function servicesLit(t: number, count = 4): number {
  const p = Math.min(1, Math.max(0, (t - 0.15) / 0.75));
  return Math.min(count, Math.floor(p * count + 1e-9));
}

export interface SkillNode {
  name: string;
  hub: number;
  position: Vec3;
}

/**
 * Deterministic constellation for the skills chapter: one hub per group on an ellipse,
 * the group's skills spread around their hub on a small Fibonacci sphere.
 */
export function skillLayout(groups: { group: string; items: string[] }[]): {
  hubs: { name: string; position: Vec3 }[];
  nodes: SkillNode[];
} {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const hubs = groups.map((g, i) => {
    const a = (i / groups.length) * Math.PI * 2 + 0.4;
    return {
      name: g.group,
      position: [Math.cos(a) * 4.2, Math.sin(a) * 2.6, Math.sin(i * 1.7) * 1.2] as Vec3,
    };
  });
  const nodes: SkillNode[] = [];
  groups.forEach((g, hub) => {
    const [hx, hy, hz] = hubs[hub].position;
    const n = g.items.length;
    g.items.forEach((name, k) => {
      const y = n === 1 ? 0 : 1 - (k / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * k + hub;
      const radius = 1.15 + (k % 2) * 0.3;
      nodes.push({
        name,
        hub,
        position: [hx + Math.cos(theta) * r * radius, hy + y * radius, hz + Math.sin(theta) * r * radius],
      });
    });
  });
  return { hubs, nodes };
}

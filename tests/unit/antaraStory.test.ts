import { describe, expect, test } from "vitest";
import { EDGES, NODES, PHASE_LABELS, storyAt } from "@/lib/antaraStory";
import { site } from "@/content/site";

describe("storyAt", () => {
  test.each([
    [0, "idle"],
    [0.25, "discover"],
    [0.45, "checkout"],
    [0.55, "failed"],
    [0.7, "recovering"],
    [0.85, "recovered"],
    [0.95, "analytics"],
    [1, "analytics"],
    [-1, "idle"],
    [2, "analytics"],
  ] as const)("storyAt(%f) → %s", (p, phase) => expect(storyAt(p).phase).toBe(phase));

  test("boundaries belong to the later phase", () => {
    expect(storyAt(0.1).phase).toBe("discover");
    expect(storyAt(0.4).phase).toBe("checkout");
    expect(storyAt(0.9).phase).toBe("analytics");
  });

  test("idle lights nothing", () => expect(storyAt(0.05).activeEdges).toEqual([]));
  test("discover lights the agent chain", () =>
    expect(storyAt(0.3).activeEdges).toEqual(["customer-intent", "intent-recommend", "recommend-growth"]));
  test("checkout lights growth → razorpay", () => expect(storyAt(0.45).activeEdges).toEqual(["growth-razorpay"]));
  test("recovering lights the recovery path", () =>
    expect(storyAt(0.7).activeEdges).toEqual(["razorpay-recovery", "recovery-customer"]));
  test("analytics lights the dashboard path", () =>
    expect(storyAt(0.95).activeEdges).toEqual(["razorpay-dashboard", "dashboard-analyst"]));
  test("local progress runs 0→1 inside each phase", () => {
    expect(storyAt(0.1).local).toBeCloseTo(0);
    expect(storyAt(0.25).local).toBeCloseTo(0.5);
    expect(storyAt(1).local).toBeCloseTo(1);
  });
});

describe("graph data", () => {
  test("five agent nodes use the short agent names from site content", () => {
    const agents = NODES.filter((n) => n.kind === "agent");
    expect(agents.map((n) => n.id)).toEqual(site.projects.antara.agents.map((a) => a.id));
    expect(agents.map((n) => n.label)).toEqual(site.projects.antara.agents.map((a) => a.short));
  });
  test("system node labels come from site content", () => {
    for (const n of NODES.filter((x) => x.kind === "system")) {
      expect(n.label).toBe(site.antaraNodes[n.id as keyof typeof site.antaraNodes]);
    }
  });
  test("edges reference real nodes and use from-to ids", () => {
    for (const e of EDGES) {
      expect(NODES.some((n) => n.id === e.from)).toBe(true);
      expect(NODES.some((n) => n.id === e.to)).toBe(true);
      expect(e.id).toBe(`${e.from}-${e.to}`);
    }
  });
  test("every active edge exists", () => {
    const ids = new Set(EDGES.map((e) => e.id));
    for (const p of [0.3, 0.45, 0.7, 0.95]) storyAt(p).activeEdges.forEach((id) => expect(ids.has(id)).toBe(true));
  });
  test("every phase has a HUD label", () => {
    for (const phase of ["idle", "discover", "checkout", "failed", "recovering", "recovered", "analytics"] as const) {
      expect(PHASE_LABELS[phase].length).toBeGreaterThan(0);
    }
  });
});

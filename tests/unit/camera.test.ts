import { describe, expect, test } from "vitest";
import { MOBILE_WAYPOINTS, WAYPOINTS, chapterAt, chapterKeys, poseAt, scrollToT, type Waypoint } from "@/lib/camera";

const W: Waypoint[] = [
  { chapter: "hero", position: [0, 0, 10], target: [0, 0, 0] },
  { chapter: "services", position: [0, -10, 10], target: [0, -10, 0] },
];
const ORDER = ["hero", "services", "antara", "medflow", "skills", "proof", "contact"];

describe("poseAt", () => {
  test("t=0 is the first waypoint", () => expect(poseAt(W, 0).position).toEqual([0, 0, 10]));
  test("t=1 is the second waypoint", () => expect(poseAt(W, 1).position).toEqual([0, -10, 10]));
  test("t=0.5 is the midpoint (smoothstep(0.5)=0.5)", () => expect(poseAt(W, 0.5).position[1]).toBeCloseTo(-5));
  test("easing: t=0.25 is less than a quarter of the way", () =>
    expect(Math.abs(poseAt(W, 0.25).position[1])).toBeLessThan(2.5));
  test("clamps below and above", () => {
    expect(poseAt(W, -3).position).toEqual([0, 0, 10]);
    expect(poseAt(W, 9).position).toEqual([0, -10, 10]);
  });
  test("interpolates the target too", () => expect(poseAt(W, 0.5).target[1]).toBeCloseTo(-5));
});

describe("waypoint tables", () => {
  test("desktop order matches chapters", () => expect(WAYPOINTS.map((w) => w.chapter)).toEqual(ORDER));
  test("mobile order matches chapters", () => expect(MOBILE_WAYPOINTS.map((w) => w.chapter)).toEqual(ORDER));
});

describe("scrollToT", () => {
  const keys: [number, number][] = [[0, 0], [1000, 1], [3000, 2]];
  test("top of page is t=0", () => expect(scrollToT(0, keys)).toBe(0));
  test("halfway between first two keys", () => expect(scrollToT(500, keys)).toBeCloseTo(0.5));
  test("exactly on a key", () => expect(scrollToT(1000, keys)).toBe(1));
  test("uneven segment lengths", () => expect(scrollToT(2000, keys)).toBeCloseTo(1.5));
  test("clamps past the last key", () => expect(scrollToT(9999, keys)).toBe(2));
  test("clamps negative scroll", () => expect(scrollToT(-50, keys)).toBe(0));
  test("zero-length segment does not produce NaN", () =>
    expect(scrollToT(10, [[0, 0], [10, 1], [10, 2], [20, 3]])).toBe(2));
  test("holds a chapter across its section", () => {
    const hold: [number, number][] = [[0, 0], [100, 0], [200, 1], [800, 1], [900, 2]];
    expect(scrollToT(50, hold)).toBe(0);
    expect(scrollToT(150, hold)).toBeCloseTo(0.5);
    expect(scrollToT(500, hold)).toBe(1);
    expect(scrollToT(850, hold)).toBeCloseTo(1.5);
  });
});

describe("chapterKeys", () => {
  test("tall section holds; short section passes straight through", () => {
    // vh = 1000, anchor line 0.35: hero 0–1000, antara 1000–4000, contact 4000–5000
    const keys = chapterKeys([{ top: 0, height: 1000 }, { top: 1000, height: 3000 }, { top: 4000, height: 1000 }], 1000, 0.35);
    expect(keys).toEqual([[0, 0], [0, 0], [650, 1], [3000, 1], [3650, 2], [4000, 2]]);
  });
  test("keys are never descending", () => {
    const keys = chapterKeys([{ top: 0, height: 300 }, { top: 300, height: 200 }, { top: 500, height: 900 }], 1000, 0.35);
    for (let i = 1; i < keys.length; i++) expect(keys[i][0]).toBeGreaterThanOrEqual(keys[i - 1][0]);
  });
});

describe("chapterAt", () => {
  test("rounds to the nearest chapter", () => {
    expect(chapterAt(WAYPOINTS, 0.4)).toBe("hero");
    expect(chapterAt(WAYPOINTS, 0.6)).toBe("services");
    expect(chapterAt(WAYPOINTS, 6)).toBe("contact");
  });
});

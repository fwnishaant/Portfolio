import { describe, expect, test } from "vitest";
import { effectsEnabled, introEase, parallaxTarget } from "@/lib/motion";

describe("introEase", () => {
  test("starts at 0", () => expect(introEase(0, 1.2)).toBe(0));
  test("ends at 1 after the duration", () => expect(introEase(1.2, 1.2)).toBe(1));
  test("clamps beyond the duration", () => expect(introEase(9, 1.2)).toBe(1));
  test("eases out: past halfway at half time", () => expect(introEase(0.6, 1.2)).toBeGreaterThan(0.5));
  test("negative time is 0", () => expect(introEase(-1, 1.2)).toBe(0));
});

describe("effectsEnabled", () => {
  test("on for desktop at high quality", () => expect(effectsEnabled({ isMobile: false, quality: "high" })).toBe(true));
  test("off on mobile", () => expect(effectsEnabled({ isMobile: true, quality: "high" })).toBe(false));
  test("off at low quality", () => expect(effectsEnabled({ isMobile: false, quality: "low" })).toBe(false));
});

describe("parallaxTarget", () => {
  test("centre pointer gives no offset", () => expect(parallaxTarget(0, 0, 0.6)).toEqual([0, 0]));
  test("scales with strength and inverts y (screen down = world down)", () =>
    expect(parallaxTarget(1, 1, 0.6)).toEqual([0.6, -0.6]));
  test("clamps runaway pointer values", () => expect(parallaxTarget(5, -5, 0.6)).toEqual([0.6, 0.6]));
});

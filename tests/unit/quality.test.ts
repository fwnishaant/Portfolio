import { describe, expect, test } from "vitest";
import { createQualityController } from "@/lib/quality";

describe("quality controller", () => {
  test("starts high", () => expect(createQualityController().level()).toBe("high"));

  test("stays high at 60fps", () => {
    const q = createQualityController();
    for (let i = 0; i < 240; i++) q.sample(1 / 60);
    expect(q.level()).toBe("high");
  });

  test("drops at 30fps after a full window", () => {
    const q = createQualityController();
    for (let i = 0; i < 70; i++) q.sample(1 / 30);
    expect(q.level()).toBe("low");
  });

  test("never upgrades back", () => {
    const q = createQualityController();
    for (let i = 0; i < 70; i++) q.sample(1 / 30);
    for (let i = 0; i < 600; i++) q.sample(1 / 60);
    expect(q.level()).toBe("low");
  });

  test("a single slow frame does not drop", () => {
    const q = createQualityController();
    q.sample(0.5);
    for (let i = 0; i < 120; i++) q.sample(1 / 60);
    expect(q.level()).toBe("high");
  });

  test("respects a custom threshold", () => {
    const q = createQualityController({ lowFps: 20 });
    for (let i = 0; i < 70; i++) q.sample(1 / 30);
    expect(q.level()).toBe("high");
  });

  test("drops when every frame is very slow (3 fps)", () => {
    const q = createQualityController();
    for (let i = 0; i < 20; i++) q.sample(1 / 3);
    expect(q.level()).toBe("low");
  });
});

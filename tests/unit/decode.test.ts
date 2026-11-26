import { describe, expect, test } from "vitest";
import { decodeFrame } from "@/lib/decode";

const r = () => 0.5;

describe("decodeFrame", () => {
  test("progress 1 returns the target", () => expect(decodeFrame("Hello AI", 1, r)).toBe("Hello AI"));
  test("length is preserved", () => expect(decodeFrame("Hello AI", 0.3, r)).toHaveLength(8));
  test("spaces are preserved", () => expect(decodeFrame("a b", 0, r)[1]).toBe(" "));
  test("revealed prefix is exact", () =>
    expect(decodeFrame("ABCDEFGHIJ", 0.5, r).slice(0, 5)).toBe("ABCDE"));
  test("unrevealed characters are scrambled", () =>
    expect(decodeFrame("ABCDEFGHIJ", 0, () => 0)).not.toBe("ABCDEFGHIJ"));
  test("progress clamps above 1", () => expect(decodeFrame("AB", 7, r)).toBe("AB"));
  test("progress clamps below 0", () => expect(decodeFrame("AB", -2, r)).toHaveLength(2));
});

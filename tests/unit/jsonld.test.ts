import { expect, test } from "vitest";
import { serializeJsonLd } from "@/lib/jsonld";

test("escapes < so the script tag cannot be closed early", () => {
  const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
  expect(out).not.toContain("<");
  expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
});

test("round-trips plain data", () => {
  expect(JSON.parse(serializeJsonLd({ a: 1, b: ["x"] }))).toEqual({ a: 1, b: ["x"] });
});

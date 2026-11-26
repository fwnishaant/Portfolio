const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#*";

/**
 * One frame of the "decode" text effect: the first `progress` share of characters
 * show the real text, the rest are random glyphs. Spaces always stay spaces.
 */
export function decodeFrame(target: string, progress: number, rand: () => number): string {
  const p = Math.min(1, Math.max(0, progress));
  const revealed = Math.floor(p * target.length);
  let out = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (i < revealed || ch === " ") {
      out += ch;
    } else {
      out += GLYPHS[Math.floor(rand() * GLYPHS.length) % GLYPHS.length];
    }
  }
  return out;
}

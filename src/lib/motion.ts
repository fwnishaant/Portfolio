import type { QualityLevel } from "./quality";

/** Ease-out-cubic progress of the intro after `elapsed` seconds of a `duration`-second intro. */
export function introEase(elapsed: number, duration: number): number {
  const x = Math.min(1, Math.max(0, elapsed / duration));
  return 1 - Math.pow(1 - x, 3);
}

/** Post-processing (bloom, grain, vignette) only runs on desktop-class devices at high quality. */
export function effectsEnabled({ isMobile, quality }: { isMobile: boolean; quality: QualityLevel }): boolean {
  return !isMobile && quality === "high";
}

/** Camera offset for a pointer at normalised (x, y) in [-1, 1]; screen-down maps to world-down. */
export function parallaxTarget(x: number, y: number, strength: number): [number, number] {
  const cx = Math.min(1, Math.max(-1, x));
  const cy = Math.min(1, Math.max(-1, y));
  return [cx * strength + 0, -cy * strength + 0];
}

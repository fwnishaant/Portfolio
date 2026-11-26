export type QualityLevel = "high" | "low";

/**
 * Watches frame times and drops to "low" quality once a full measurement window
 * averages below `lowFps`. It never upgrades again, which avoids flickering between modes.
 * Frames longer than 250 ms are capped at 250 ms, so one hitch (a tab switch) barely moves the
 * average while a GPU that is slow on every frame still drops to "low".
 */
export function createQualityController(opts: { lowFps?: number; windowSeconds?: number } = {}) {
  const lowFps = opts.lowFps ?? 45;
  const windowSeconds = opts.windowSeconds ?? 2;
  let level: QualityLevel = "high";
  let elapsed = 0;
  let frames = 0;

  return {
    sample(deltaSeconds: number): QualityLevel {
      if (level === "low" || deltaSeconds <= 0) return level;
      elapsed += Math.min(deltaSeconds, 0.25);
      frames += 1;
      if (elapsed >= windowSeconds - 1e-9) {
        if (frames / elapsed < lowFps) level = "low";
        elapsed = 0;
        frames = 0;
      }
      return level;
    },
    level(): QualityLevel {
      return level;
    },
  };
}

import type { ChapterId } from "@/content/types";

export type Vec3 = [number, number, number];

export interface Waypoint {
  chapter: ChapterId;
  position: Vec3;
  target: Vec3;
}

/**
 * World layout (shared with the scene components):
 *  core (hero) at origin · ANTARA graph at y=-30 · MedFlow panels at x=18,y=-55
 *  skills cluster at x=-18,y=-80 · closing core at y=-105.
 * Desktop framings push the subject into the empty half of each section's layout.
 */
export const WAYPOINTS: Waypoint[] = [
  { chapter: "hero", position: [-3.4, 0.2, 11], target: [-3.4, 0, 0] },
  { chapter: "services", position: [-6.5, -3, 17], target: [-6.5, -2, 0] },
  { chapter: "antara", position: [-6.6, -30, 20], target: [-6.6, -30, 0] },
  { chapter: "medflow", position: [23, -55, 15], target: [23, -55, 0] },
  { chapter: "skills", position: [-18, -80, 19], target: [-18, -80, 0] },
  { chapter: "proof", position: [-7, -92, 18], target: [-7, -94, 0] },
  { chapter: "contact", position: [-3.6, -104.8, 11], target: [-3.6, -105, 0] },
];

export const MOBILE_WAYPOINTS: Waypoint[] = [
  { chapter: "hero", position: [0, -3.6, 17], target: [0, -3.6, 0] },
  { chapter: "services", position: [0, -10.5, 18], target: [0, -10.5, 0] },
  { chapter: "antara", position: [0, -31, 21], target: [0, -31, 0] },
  { chapter: "medflow", position: [18, -55, 19], target: [18, -55, 0] },
  { chapter: "skills", position: [-18, -80, 24], target: [-18, -80, 0] },
  { chapter: "proof", position: [-7, -93, 22], target: [-7, -94, 0] },
  { chapter: "contact", position: [0, -107.5, 15], target: [0, -107.5, 0] },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (x: number) => x * x * (3 - 2 * x);
const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

/** Camera pose at fractional chapter index `t` (eased between neighbouring waypoints). */
export function poseAt(waypoints: Waypoint[], t: number): { position: Vec3; target: Vec3 } {
  const tt = clamp(t, 0, waypoints.length - 1);
  const i = Math.floor(tt);
  const j = Math.min(i + 1, waypoints.length - 1);
  const k = smoothstep(tt - i);
  return {
    position: mix(waypoints[i].position, waypoints[j].position, k),
    target: mix(waypoints[i].target, waypoints[j].target, k),
  };
}

/** A scroll keyframe: at scroll offset [0] the camera sits at fractional chapter [1]. */
export type ScrollKey = [number, number];

/** Maps a scroll offset to a fractional chapter index by linear interpolation between keyframes. */
export function scrollToT(scrollY: number, keys: ScrollKey[]): number {
  if (keys.length === 0) return 0;
  const last = keys.length - 1;
  if (scrollY <= keys[0][0]) return keys[0][1];
  if (scrollY >= keys[last][0]) return keys[last][1];
  let i = 0;
  for (let k = 0; k < last; k++) if (keys[k][0] <= scrollY) i = k;
  const [y0, t0] = keys[i];
  const [y1, t1] = keys[i + 1];
  const span = y1 - y0;
  return span > 0 ? t0 + ((scrollY - y0) / span) * (t1 - t0) : t1;
}

/**
 * Builds scroll keyframes from section geometry. Chapter i is reached when its top crosses
 * `line` x viewport height, and held until its bottom reaches the viewport bottom, so tall
 * sections (ANTARA) keep their subject on screen while the visitor reads.
 */
export function chapterKeys(sections: { top: number; height: number }[], vh: number, line: number): ScrollKey[] {
  const keys: ScrollKey[] = [];
  let prev = 0;
  sections.forEach((s, i) => {
    const start = i === 0 ? 0 : Math.max(prev, s.top - vh * line);
    const end = Math.max(start, s.top + s.height - vh);
    keys.push([start, i], [end, i]);
    prev = end;
  });
  return keys;
}

/** The chapter nearest to `t`. */
export function chapterAt(waypoints: Waypoint[], t: number): ChapterId {
  return waypoints[clamp(Math.round(t), 0, waypoints.length - 1)].chapter;
}

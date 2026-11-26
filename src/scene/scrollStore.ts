"use client";

import Lenis from "lenis";
import type { ChapterId } from "@/content/types";
import { PHASE_LABELS, storyAt, type Phase } from "@/lib/antaraStory";
import { WAYPOINTS, chapterAt, chapterKeys, scrollToT, type ScrollKey } from "@/lib/camera";

/** Mutable scroll state read by scene components inside useFrame (never React state). */
export const scrollState: {
  t: number;
  chapter: ChapterId;
  reducedMotion: boolean;
  antaraProgress: number;
  antaraPhase: Phase;
  hoveredSkill: string | null;
  pointer: { x: number; y: number };
  effects: boolean;
} = {
  t: 0,
  chapter: "hero",
  reducedMotion: false,
  antaraProgress: 0,
  antaraPhase: "idle",
  hoveredSkill: null,
  pointer: { x: 0, y: 0 },
  effects: false,
};

const CHAPTERS = WAYPOINTS.map((w) => w.chapter);
/** A chapter becomes "current" when its top passes this share of the viewport height. */
const ANCHOR_LINE = 0.35;

/**
 * Starts smooth scrolling (Lenis, skipped for reduced motion) and keeps `scrollState`
 * in sync with the page. Returns a cleanup function.
 */
export function initScroll(): () => void {
  scrollState.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let keys: ScrollKey[] = [];
  let antaraTop = 0;
  let antaraHeight = 1;
  let hudSynced = false;

  const docTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

  const measure = () => {
    const vh = window.innerHeight;
    keys = chapterKeys(
      CHAPTERS.map((id) => {
        const el = document.getElementById(id);
        return el ? { top: docTop(el), height: el.offsetHeight } : { top: 0, height: 0 };
      }),
      vh,
      ANCHOR_LINE,
    );
    const antara = document.getElementById("antara");
    if (antara) {
      antaraTop = docTop(antara);
      antaraHeight = Math.max(1, antara.offsetHeight - vh * 0.5);
    }
  };

  const update = () => {
    const y = window.scrollY;
    scrollState.t = scrollToT(y, keys);
    scrollState.chapter = chapterAt(WAYPOINTS, scrollState.t);
    const p = (y + window.innerHeight * 0.5 - antaraTop) / antaraHeight;
    scrollState.antaraProgress = Math.min(1, Math.max(0, p));
    const phase = storyAt(scrollState.antaraProgress).phase;
    if (phase !== scrollState.antaraPhase || !hudSynced) {
      scrollState.antaraPhase = phase;
      const hud = document.querySelector<HTMLElement>("[data-antara-phase]");
      if (hud) {
        hud.textContent = PHASE_LABELS[phase];
        hud.dataset.phase = phase;
        hudSynced = true;
      }
    }
  };

  measure();
  update();

  const lenis = scrollState.reducedMotion
    ? null
    : new Lenis({ autoRaf: true, anchors: true, lerp: 0.09, wheelMultiplier: 0.9 });

  const onScroll = () => update();
  const onResize = () => {
    measure();
    update();
  };
  const onPointerOver = (e: PointerEvent) => {
    const chip = (e.target as Element | null)?.closest?.("[data-skill]");
    scrollState.hoveredSkill = chip ? chip.getAttribute("data-skill") : null;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  document.addEventListener("pointerover", onPointerOver);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(onResize);
  ro.observe(document.body);

  const debug = process.env.NODE_ENV !== "production" || new URLSearchParams(window.location.search).has("debug");
  if (debug) (window as unknown as { __scene: typeof scrollState }).__scene = scrollState;

  return () => {
    document.removeEventListener("pointerover", onPointerOver);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    ro.disconnect();
    lenis?.destroy();
  };
}

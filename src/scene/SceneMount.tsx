"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { hasWebGL } from "@/lib/webgl";
import { Fallback } from "./Fallback";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { initScroll } from "./scrollStore";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

type Mode = "pending" | "webgl" | "fallback";

/** Desktop: boot once the hero headline has decoded (~1.1 s) and the browser is idle. */
const DESKTOP_BOOT_DELAY_MS = 1500;
/** Phones: boot on the first touch / scroll / key, or after this long without one. */
const PHONE_BOOT_TIMEOUT_MS = 8000;
const INTERACTIONS = ["pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;

/**
 * Shows the static constellation immediately, then boots the WebGL scene and cross-fades to it
 * after its first rendered frame. Content never waits on any of this. Compiling the 3D blocks the
 * main thread for a moment, so phones defer it until the visitor first interacts.
 */
export function SceneMount() {
  const [mode, setMode] = useState<Mode>("pending");
  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => initScroll(), []);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 768px)").matches;
    let done = false;
    let idle = 0;
    const onInteract = () => decide();
    const cleanupListeners = () =>
      INTERACTIONS.forEach((ev) => window.removeEventListener(ev, onInteract));
    const decide = () => {
      if (done) return;
      done = true;
      cleanupListeners();
      setIsMobile(phone);
      setMode(hasWebGL() ? "webgl" : "fallback");
    };

    let timer: ReturnType<typeof setTimeout>;
    if (phone) {
      INTERACTIONS.forEach((ev) => window.addEventListener(ev, onInteract, { passive: true, once: true }));
      timer = globalThis.setTimeout(decide, PHONE_BOOT_TIMEOUT_MS);
    } else {
      timer = globalThis.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(decide, { timeout: 1000 });
        else decide();
      }, DESKTOP_BOOT_DELAY_MS);
    }
    return () => {
      done = true;
      cleanupListeners();
      globalThis.clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, []);

  const toFallback = () => {
    setReady(false);
    setMode("fallback");
  };
  const showCanvas = mode === "webgl";
  const showFallback = mode !== "webgl" || !ready;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      {showFallback && (
        <div className="absolute inset-0">
          <Fallback />
        </div>
      )}
      {showCanvas && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneErrorBoundary onError={toFallback}>
            <Scene isMobile={isMobile} onReady={() => setReady(true)} onContextLost={toFallback} />
          </SceneErrorBoundary>
        </div>
      )}
    </div>
  );
}

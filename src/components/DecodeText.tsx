"use client";

import { useEffect, useRef, useState } from "react";
import { decodeFrame } from "@/lib/decode";

type Tag = "h1" | "h2" | "span";

/**
 * Text that "decodes" from random glyphs into its real value when it scrolls into view.
 * Server HTML always contains the real text. Headings expose the real text as their accessible
 * name (aria-label); a span is only used inside a heading that already carries the name.
 * Skipped entirely when the visitor prefers reduced motion.
 */
export function DecodeText({
  text,
  as: Component = "span",
  durationMs = 600,
  className,
}: {
  text: string;
  as?: Tag;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = (now - start) / durationMs;
        if (progress >= 1) {
          setShown(text);
          return;
        }
        if (now - last > 40) {
          last = now;
          setShown(decodeFrame(text, progress, Math.random));
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text, durationMs]);

  if (Component === "span") {
    return (
      <span ref={ref as React.Ref<HTMLSpanElement>} className={className}>
        {shown}
      </span>
    );
  }
  return (
    <Component ref={ref as React.Ref<never>} aria-label={text} className={className}>
      <span aria-hidden="true">{shown}</span>
    </Component>
  );
}

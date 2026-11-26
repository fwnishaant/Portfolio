"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-3 mt-3 flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full border border-line/70 bg-bg/55 px-4 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl md:mx-auto md:mt-4 md:px-6">
        <a
          href="#hero"
          aria-label={`${site.person.name} — home`}
          className="flex items-center gap-1 font-display text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan rounded"
        >
          NT<span className="inline-block size-1.5 rounded-full bg-cyan shadow-[0_0_10px_2px_rgba(34,211,238,0.8)]" />
        </a>

        <nav aria-label="Primary">
          <ul
            id="primary-menu"
            className={`${
              open ? "flex" : "hidden"
            } absolute inset-x-3 top-[4.25rem] flex-col gap-1 rounded-3xl border border-line/70 bg-bg/90 p-3 backdrop-blur-xl md:static md:flex md:flex-row md:gap-1 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none`}
          >
            {site.nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className="label-mono block rounded-full px-4 py-3 text-muted transition-colors duration-300 hover:text-text focus-visible:outline-2 focus-visible:outline-cyan md:px-3 md:py-2"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="primary-menu"
            onClick={() => setOpen((v) => !v)}
            className="label-mono rounded-full border border-line px-3 py-2 text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-cyan md:hidden"
          >
            {site.ui.menu}
          </button>
          <a
            href="#contact"
            className="rounded-full bg-cyan px-4 py-2 text-sm font-medium text-bg shadow-[0_0_24px_-4px_rgba(34,211,238,0.7)] transition-shadow duration-300 hover:shadow-[0_0_32px_-2px_rgba(34,211,238,0.95)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
          >
            {site.hireLabel}
          </a>
        </div>
      </div>
    </header>
  );
}

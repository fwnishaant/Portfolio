import type { ReactNode } from "react";

export function Chip({ children, skill }: { children: ReactNode; skill?: string }) {
  return (
    <li
      data-skill={skill}
      className="rounded-full border border-line bg-bg-2/60 px-3 py-1 font-mono text-xs text-muted transition-colors duration-300 hover:border-cyan/60 hover:text-cyan"
    >
      {children}
    </li>
  );
}

export const container = "mx-auto w-full max-w-7xl px-5 md:px-8";
export const sectionPad = "relative py-28 md:py-40";

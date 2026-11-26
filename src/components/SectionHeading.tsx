import { DecodeText } from "@/components/DecodeText";
import type { SectionCopy } from "@/content/types";

export function SectionHeading({ copy }: { copy: SectionCopy }) {
  return (
    <header className="mb-12 md:mb-16">
      <p className="label-mono flex items-center gap-3 text-muted">
        <span className="text-cyan">{copy.index}</span>
        <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-cyan/70 to-transparent" />
        <span>{copy.label}</span>
      </p>
      <DecodeText
        as="h2"
        text={copy.title}
        className="mt-5 block font-display text-4xl font-semibold leading-[1.05] tracking-tight text-text md:text-6xl"
      />
      {copy.intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{copy.intro}</p>}
    </header>
  );
}

import { Button } from "@/components/Button";
import { container } from "@/components/Chip";
import { DecodeText } from "@/components/DecodeText";
import { site } from "@/content/site";

export function Hero() {
  const [first, ...rest] = site.person.name.split(" ");
  return (
    <section id="hero" data-chapter="hero" className="relative flex min-h-[100svh] items-end pb-20 pt-32 md:pb-28">
      <div className={container}>
        <p className="label-mono flex items-center gap-3 text-muted">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          {site.person.availability}
        </p>

        <h1
          aria-label={site.person.name}
          className="mt-6 font-display text-[clamp(3.25rem,10vw,9rem)] font-bold leading-[0.88] tracking-[-0.04em] text-text"
        >
          <DecodeText text={first} durationMs={900} className="block" />{" "}
          <DecodeText
            text={rest.join(" ")}
            durationMs={1100}
            className="block bg-gradient-to-r from-text via-[#b9c6ff] to-violet bg-clip-text text-transparent"
          />
        </h1>

        <div className="mt-10 flex flex-col gap-8">
          <div className="max-w-xl">
            <p className="font-display text-2xl font-semibold leading-snug text-text md:text-3xl">
              {site.person.headline}
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{site.person.summary}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="#antara">{site.ui.seeWork}</Button>
            <Button href="#contact" variant="ghost">
              {site.hireLabel}
            </Button>
          </div>
        </div>

        <div aria-hidden="true" className="label-mono mt-16 hidden items-center gap-4 text-muted md:flex">
          <span className="relative h-10 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-cyan motion-reduce:hidden" />
          </span>
          {site.ui.scroll}
          <span className="ml-auto">{site.person.location}</span>
        </div>
      </div>
    </section>
  );
}

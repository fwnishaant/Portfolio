import { Button } from "@/components/Button";
import { Chip, container, sectionPad } from "@/components/Chip";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";

export function Medflow() {
  const p = site.projects.medflow;
  return (
    <section id="medflow" data-chapter="medflow" className={sectionPad}>
      <div className={container}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div aria-hidden="true" className="hidden lg:block" />
          <div>
            <SectionHeading copy={site.sections.medflow} />
            <p className="font-display text-2xl font-semibold leading-snug text-text md:text-3xl">{p.tagline}</p>
            {p.context && (
              <p className="mt-5 inline-flex rounded-full border border-cyan/40 bg-cyan/10 px-4 py-1.5 text-sm text-cyan">
                {p.context}
              </p>
            )}
            {p.solution && <p className="mt-8 text-lg leading-relaxed text-muted">{p.solution}</p>}

            <ul className="mt-10 grid gap-3">
              {p.highlights.map((h, i) => (
                <li
                  key={h}
                  className="flex gap-4 rounded-2xl border border-line/80 bg-bg-2/60 p-5 leading-relaxed text-text/85 backdrop-blur-md"
                >
                  <span className="label-mono text-cyan">{String(i + 1).padStart(2, "0")}</span>
                  {h}
                </li>
              ))}
            </ul>

            <ul className="mt-10 flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap gap-3">
              {p.liveUrl && (
                <Button href={p.liveUrl} external>
                  {site.ui.liveDemo}
                </Button>
              )}
              <Button href={p.repoUrl} external variant={p.liveUrl ? "ghost" : "primary"}>
                {site.ui.viewCode}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

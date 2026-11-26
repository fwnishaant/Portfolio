import { container, sectionPad } from "@/components/Chip";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";

export function Proof() {
  return (
    <section id="proof" data-chapter="proof" className={sectionPad}>
      <div className={container}>
        <SectionHeading copy={site.sections.proof} />

        <div className="grid gap-4 lg:grid-cols-3">
          {site.achievements.map((a) => (
            <article
              key={a.title}
              className="rounded-3xl border border-line/80 bg-bg-2/50 p-7 backdrop-blur-md"
            >
              <h3 className="font-display text-2xl font-semibold tracking-tight text-text">{a.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{a.body}</p>
            </article>
          ))}
          <article className="rounded-3xl border border-line/80 bg-bg-2/50 p-7 backdrop-blur-md">
            <ul className="space-y-4">
              {site.certifications.map((c) => (
                <li key={c.name} className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-4 last:border-0 last:pb-0">
                  <span className="text-text">{c.name}</span>
                  <span className="label-mono text-violet">{c.issuer}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <ol className="relative mt-16 space-y-10 border-l border-line pl-8">
          {site.education.map((e) => (
            <li key={e.school} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[2.3rem] top-1.5 size-3 rounded-full border border-cyan bg-bg shadow-[0_0_12px_rgba(34,211,238,0.7)]"
              />
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-8">
                <div>
                  <p className="font-display text-xl font-semibold text-text">{e.school}</p>
                  <p className="text-muted">{e.detail}</p>
                </div>
                <p className="label-mono text-muted">
                  {e.period && <span className="mr-3">{e.period}</span>}
                  <span className="text-cyan">{e.score}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

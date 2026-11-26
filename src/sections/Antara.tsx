import { Button } from "@/components/Button";
import { Chip, container, sectionPad } from "@/components/Chip";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";

export function Antara() {
  const p = site.projects.antara;
  return (
    <section id="antara" data-chapter="antara" className={sectionPad}>
      <div className={container}>
        <SectionHeading copy={site.sections.antara} />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="space-y-12">
            <div>
              <p className="font-display text-2xl font-semibold leading-snug text-text md:text-3xl">{p.tagline}</p>
              {p.context && (
                <p className="mt-5 inline-flex rounded-full border border-violet/40 bg-violet/10 px-4 py-1.5 text-sm text-[#c4b5fd]">
                  {p.context}
                </p>
              )}
            </div>

            <dl className="grid gap-6 rounded-3xl border border-line/80 bg-bg-2/60 p-7 backdrop-blur-md md:p-8">
              {p.problem && (
                <div>
                  <dt className="label-mono text-danger">{site.ui.problem}</dt>
                  <dd className="mt-2 leading-relaxed text-muted">{p.problem}</dd>
                </div>
              )}
              {p.solution && (
                <div>
                  <dt className="label-mono text-success">{site.ui.solution}</dt>
                  <dd className="mt-2 leading-relaxed text-text/90">{p.solution}</dd>
                </div>
              )}
            </dl>

            <div>
              <h3 className="label-mono text-muted">{site.ui.agentsHeading}</h3>
              <ol className="mt-5 space-y-3">
                {p.agents.map((agent, i) => (
                  <li
                    key={agent.id}
                    data-agent={agent.id}
                    className="rounded-2xl border border-line/80 bg-bg/60 p-5 backdrop-blur-md transition-colors duration-500 hover:border-violet/60"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="label-mono text-violet">{String(i + 1).padStart(2, "0")}</span>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold text-text">{agent.name}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{agent.purpose}</p>
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {agent.tools.map((tool) => (
                            <li key={tool} className="rounded-md bg-cyan/10 px-2 py-0.5 font-mono text-[0.7rem] text-cyan">
                              {tool}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="label-mono text-muted">{site.ui.highlights}</h3>
              <ul className="mt-5 space-y-3">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-3 leading-relaxed text-text/85">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="label-mono text-muted">{site.ui.stack}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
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

          {/* Stage: the 3D agent constellation is framed here (rendered by the fixed canvas). */}
          <div aria-hidden="true" className="relative hidden lg:block">
            <div data-stage="antara" className="sticky top-28 h-[72vh] rounded-[2rem] border border-line/50">
              <span className="absolute left-4 top-4 size-3 border-l border-t border-cyan/60" />
              <span className="absolute right-4 top-4 size-3 border-r border-t border-cyan/60" />
              <span className="absolute bottom-4 left-4 size-3 border-b border-l border-cyan/60" />
              <span className="absolute bottom-4 right-4 size-3 border-b border-r border-cyan/60" />
              <p className="label-mono absolute left-8 top-7 text-muted">{site.ui.liveGraph}</p>
              <p data-antara-phase className="label-mono absolute bottom-7 left-8 text-cyan" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

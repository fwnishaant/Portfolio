import { Button } from "@/components/Button";
import { container } from "@/components/Chip";
import { CopyEmail } from "@/components/CopyEmail";
import { DecodeText } from "@/components/DecodeText";
import { site } from "@/content/site";

export function Contact() {
  const copy = site.sections.contact;
  return (
    <section id="contact" data-chapter="contact" className="relative flex min-h-[100svh] items-center py-28 md:py-40">
      <div className={container}>
        <p className="label-mono flex items-center gap-3 text-muted">
          <span className="text-cyan">{copy.index}</span>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-cyan/70 to-transparent" />
          <span>{copy.label}</span>
        </p>
        <DecodeText
          as="h2"
          text={site.contact.heading}
          durationMs={900}
          className="mt-6 block max-w-5xl font-display text-[clamp(2.75rem,8vw,7rem)] font-bold leading-[0.92] tracking-[-0.035em] text-text"
        />
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">{site.contact.body}</p>

        <a
          href={`mailto:${site.person.email}`}
          className="group mt-12 inline-flex max-w-full items-center gap-4 font-display text-2xl font-semibold text-text transition-colors duration-300 hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-cyan md:text-4xl"
        >
          <span className="truncate">{site.person.email}</span>
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </a>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <CopyEmail email={site.person.email} label={site.ui.copyEmail} done={site.ui.copied} />
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Button href={`mailto:${site.person.email}`}>{site.hireLabel}</Button>
          <Button href={site.person.linkedin} external variant="ghost">
            {site.ui.linkedin}
          </Button>
          <Button href={site.person.github} external variant="ghost">
            {site.ui.github}
          </Button>
          {site.person.resumeUrl && (
            <Button href={site.person.resumeUrl} external variant="ghost">
              {site.ui.downloadResume}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

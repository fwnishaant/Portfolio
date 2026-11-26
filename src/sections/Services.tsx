import { container, sectionPad } from "@/components/Chip";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";

export function Services() {
  return (
    <section id="services" data-chapter="services" className={sectionPad}>
      <div className={container}>
        <SectionHeading copy={site.sections.services} />
        <ul className="grid gap-4 md:grid-cols-2 md:gap-5">
          {site.services.map((service, i) => (
            <li
              key={service.title}
              data-service-index={i}
              className="group relative overflow-hidden rounded-3xl border border-line/80 bg-bg-2/50 p-7 backdrop-blur-md transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-cyan/50 md:p-9"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.18),transparent_65%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <p className="label-mono text-cyan">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-text md:text-[1.75rem]">
                {service.title}
              </h3>
              <p className="mt-3 leading-relaxed text-muted">{service.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

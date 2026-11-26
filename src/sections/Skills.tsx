import { Chip, container, sectionPad } from "@/components/Chip";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";

export function Skills() {
  return (
    <section id="skills" data-chapter="skills" className={sectionPad}>
      <div className={container}>
        <SectionHeading copy={site.sections.skills} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.skills.map((group) => (
            <div
              key={group.group}
              className="rounded-3xl border border-line/80 bg-bg-2/50 p-6 backdrop-blur-md transition-colors duration-500 hover:border-violet/50"
            >
              <h3 className="label-mono text-cyan">{group.group}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Chip key={item} skill={item}>
                    {item}
                  </Chip>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

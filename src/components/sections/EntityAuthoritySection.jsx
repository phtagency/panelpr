import { CircleHelp } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { LUCIDE_ICONS } from "@/lib/lucide-icons";

export default function EntityAuthoritySection({ content }) {
  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          centered
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <div className="grid grid-cols-3 gap-6 max-[768px]:mx-auto max-[768px]:max-w-[400px] max-[768px]:grid-cols-1">
          {content.items.map(({ id, title, description, icon }) => {
            const Icon = LUCIDE_ICONS[icon] ?? CircleHelp;
            return (
              <article
                key={id}
                className="rounded-3xl border border-line bg-surface px-[30px] py-9 text-center"
              >
                <div className="mx-auto mb-5 grid h-[60px] w-[60px] place-items-center rounded-2xl bg-brand-bg">
                  <Icon className="h-7 w-7 text-brand" />
                </div>
                <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

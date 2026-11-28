import SectionHeading from "@/components/SectionHeading";
import { CircleHelp } from "lucide-react";
import { LUCIDE_ICONS } from "@/lib/lucide-icons";

export default function ServicesSection({ content }) {
  return (
    <section id="services" className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {content.items.map(({ id, tag, title, description, bullets, featured, icon }) => {
            const Icon = LUCIDE_ICONS[icon] ?? CircleHelp;
            return (
            <article
              key={id}
              className={`group relative overflow-hidden rounded-3xl border p-9 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_24px_48px_-16px_rgb(109_40_217_/_0.12)] max-sm:p-7 ${
                featured
                  ? "border-transparent bg-gradient-to-br from-brand-dark to-brand text-white"
                  : "border-line bg-surface"
              }`}
            >
              <div
                className={`mb-5 grid h-14 w-14 place-items-center rounded-[14px] ${
                  featured ? "bg-white/15" : "bg-brand-bg"
                }`}
              >
                <Icon
                  className={`h-[26px] w-[26px] ${
                    featured ? "text-white" : "text-brand"
                  }`}
                />
              </div>
              <p
                className={`mb-3 text-xs font-semibold tracking-wider uppercase ${
                  featured ? "text-white/70" : "text-brand"
                }`}
              >
                {tag}
              </p>
              <h3 className="mb-2.5 font-display text-[28px] font-bold">
                {title}
              </h3>
              <p
                className={`mb-5 leading-relaxed ${
                  featured ? "text-white/85" : "text-ink-secondary"
                }`}
              >
                {description}
              </p>
              <ul>
                {bullets.map((item, index) => (
                  <li
                    key={`${id}-${index}`}
                    className="flex items-start gap-2.5 py-1.5 text-[15px]"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-px shrink-0 font-semibold ${
                        featured ? "text-white/70" : "text-brand"
                      }`}
                    >
                      →
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

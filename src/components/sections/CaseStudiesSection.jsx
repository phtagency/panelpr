import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { DEFAULT_HOME_CONTENT } from "@/lib/admin/home-content-shared";

export default function CaseStudiesSection({
  content = DEFAULT_HOME_CONTENT.ourWork,
}) {
  return (
    <section id="cases" className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <div className="grid grid-cols-3 gap-6 max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
          {content.items.map(({ id, name, role, imageUrl, imageAlt, url }) => (
            <a
              key={id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_32px_48px_-20px_rgb(109_40_217_/_0.15)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand/15 to-brand-light/15">
                <Image
                  src={imageUrl}
                  alt={imageAlt || `${name} Google Knowledge Panel`}
                  fill
                  sizes="(max-width: 540px) 100vw, (max-width: 860px) 50vw, 33vw"
                  unoptimized
                  className="object-cover object-left-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-6 pt-[22px] pb-[26px]">
                <h3 className="mb-1 font-display text-[19px] font-bold">{name}</h3>
                <p className="mb-3.5 text-sm text-muted">{role}</p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
                  View live panel <span aria-hidden="true">↗</span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

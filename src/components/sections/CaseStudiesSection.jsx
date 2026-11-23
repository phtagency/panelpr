import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";

const cases = [
  {
    name: "Evan Rama",
    role: "Entrepreneur",
    image: "evan-rama.jpeg",
    href: "https://share.google/3ejdc4Lk9wisq4CdJ",
  },
  {
    name: "Paula Eleta Barišić",
    role: "Model",
    image: "paula-eleta-barisic.jpeg",
    href: "https://share.google/NC3sBS8466hFD4z9d",
  },
  {
    name: "Annette Clayton",
    role: "Chairperson of Schneider Electric USA, Inc.",
    image: "annette-clayton.jpeg",
    href: "https://share.google/63yR2wQev5zuxDfQK",
  },
  {
    name: "Hatem Mabrouk",
    role: "Professor",
    image: "hatem-mabrouk.jpeg",
    href: "https://share.google/oQCDUg24Xid6EJBbd",
  },
  {
    name: "Ernest Sturm",
    role: "Founder of Runway Influence",
    image: "ernest-sturm.jpeg",
    href: "https://share.google/6GykIfk77iDOdiQAI",
  },
];

export default function CaseStudiesSection() {
  return (
    <section id="cases" className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="Our Work"
          title="Real people. Real Knowledge Panels."
          description="Search any name below on Google, or open the live panel to verify."
        />
        <div className="grid grid-cols-3 gap-6 max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
          {cases.map(({ name, role, image, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_32px_48px_-20px_rgb(109_40_217_/_0.15)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand/15 to-brand-light/15">
                <Image
                  src={`/images/${image}`}
                  alt={`${name} Google Knowledge Panel`}
                  fill
                  sizes="(max-width: 540px) 100vw, (max-width: 860px) 50vw, 33vw"
                  className="object-cover object-left-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-6 pt-[22px] pb-[26px]">
                <h3 className="mb-1 font-display text-[19px] font-bold">
                  {name}
                </h3>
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

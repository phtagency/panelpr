import SectionHeading from "@/components/SectionHeading";
import { DocumentIcon, PanelIcon } from "@/components/Icons";

const services = [
  {
    tag: "Core Service",
    title: "Google Knowledge Panel",
    description:
      "The info box that appears when someone searches your name or brand on Google — your verified, authoritative digital identity.",
    items: [
      "Entity research and eligibility assessment",
      "Wikipedia, Wikidata and structured data",
      "Schema markup and Knowledge Graph signals",
      "Claim, verify and edit the panel",
      "Monitoring and lifetime guarantee",
    ],
    featured: true,
    Icon: PanelIcon,
  },
  {
    tag: "Authority Builder",
    title: "Digital PR",
    description:
      "Third-party coverage in top-tier publications that proves you are notable, ranks for your name, and strengthens every entity signal.",
    items: [
      "Editorial features in major magazines",
      "Press releases and media placements",
      "Founder and brand storytelling",
      "Reputation building in search results",
    ],
    featured: false,
    Icon: DocumentIcon,
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="What We Do"
          title="Two services. One credible presence."
          description="Google trusts what the web agrees on. Panel PR builds the entity signals and media authority that make you the definitive result when someone searches your name."
        />
        <div className="grid grid-cols-2 gap-6 max-[860px]:grid-cols-1">
          {services.map(({ tag, title, description, items, featured, Icon }) => (
            <article
              key={title}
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
                {items.map((item) => (
                  <li
                    key={item}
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
          ))}
        </div>
      </div>
    </section>
  );
}

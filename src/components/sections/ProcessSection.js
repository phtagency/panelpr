import SectionHeading from "@/components/SectionHeading";

const steps = [
  [
    "Audit",
    "We analyze your search results, existing online presence and eligibility for a Knowledge Panel.",
  ],
  [
    "Build Sources",
    "Wikipedia-grade pages, Wikidata entry, wiki profiles and magazine features create independent references.",
  ],
  [
    "Connect Signals",
    "Schema markup, structured data and consistent profiles tie every reference back to one distinct entity — you.",
  ],
  [
    "Claim & Monitor",
    "You verify the panel through Google, and we keep it accurate with ongoing monitoring.",
  ],
];

export default function ProcessSection() {
  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="Our Process"
          title="How we get you a Knowledge Panel"
          description="A clear four-step sequence, built for the way Google verifies entities."
        />
        <ol className="grid grid-cols-4 max-[768px]:grid-cols-2 max-[768px]:gap-x-4 max-[768px]:gap-y-6">
          {steps.map(([title, description], index) => (
            <li
              key={title}
              className={`relative border-t-[3px] px-6 pt-8 first:border-brand first:pl-0 max-[768px]:px-0 ${
                index === 0 ? "border-brand" : "border-line"
              }`}
            >
              <span className="mb-3 block font-display text-[40px] leading-none font-extrabold tracking-[-0.03em] text-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

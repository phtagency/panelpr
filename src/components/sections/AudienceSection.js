import SectionHeading from "@/components/SectionHeading";

const audiences = [
  "Founders & CEOs",
  "Executives",
  "Creators & Influencers",
  "Authors & Speakers",
  "Musicians & Artists",
  "Professionals",
  "Politicians",
  "Athletes",
  "Brands & Companies",
  "Organizations",
  "Public Figures",
  "Academics & Researchers",
];

export default function AudienceSection() {
  return (
    <section className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="Who We Work With"
          title="Knowledge Panels for every kind of leader."
          description="Panel PR works with individuals and organizations who want to establish a recognized, authoritative presence in Google Search."
        />
        <ul className="flex flex-wrap gap-3">
          {audiences.map((audience) => (
            <li
              key={audience}
              className="rounded-full border border-line bg-surface px-6 py-3 text-[15px] font-medium text-ink-secondary transition-colors hover:border-brand hover:bg-brand-bg hover:text-brand"
            >
              {audience}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

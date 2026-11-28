import SectionHeading from "@/components/SectionHeading";

export default function AudienceSection({ content }) {
  return (
    <section className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <ul className="flex flex-wrap gap-3">
          {content.items.map(({ id, label }) => (
            <li
              key={id}
              className="rounded-full border border-line bg-surface px-6 py-3 text-[15px] font-medium text-ink-secondary transition-colors hover:border-brand hover:bg-brand-bg hover:text-brand"
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

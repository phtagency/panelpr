import SectionHeading from "@/components/SectionHeading";

export default function FaqSection({ content }) {
  return (
    <section id="faq" className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <div className="max-w-[800px]">
          {content.items.map(({ id, question, answer }) => (
            <details
              key={id}
              className="group mb-2.5 overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-display text-[17px] font-semibold transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-2xl font-bold text-brand"
                >
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </summary>
              <p className="max-w-[46em] px-6 pb-[22px] leading-relaxed text-ink-secondary">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

import SectionHeading from "@/components/SectionHeading";

export default function ProcessSection({ content }) {
  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          description={content.description}
        />
        <ol className="grid grid-cols-4 max-[768px]:grid-cols-2 max-[768px]:gap-x-4 max-[768px]:gap-y-6">
          {content.items.map(({ id, title, description }, index) => (
            <li
              key={id}
              className={`relative border-t-[3px] px-6 pt-8 first:border-brand first:pl-0 max-[768px]:px-0 ${
                index === 0 ? "border-brand" : "border-line"
              }`}
            >
              <span className="mb-3 block font-display text-[40px] leading-[1.1] font-extrabold tracking-[-0.03em] tabular-nums text-brand">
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

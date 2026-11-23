import SectionHeading from "@/components/SectionHeading";

const media = [
  ["Forbes", ""],
  ["TechCrunch", "font-serif italic"],
  ["Bloomberg", ""],
  ["TIME", "text-xs font-extrabold tracking-wider uppercase"],
  ["Nasdaq", ""],
  ["Business Insider", "font-serif"],
  ["Harper's Bazaar", "font-serif italic"],
  ["Mashable", ""],
  ["Entrepreneur", "font-serif italic"],
  ["Fortune", "font-serif"],
  ["CNBC", "text-xs font-extrabold tracking-wider uppercase"],
  ["Reuters", "text-xs font-extrabold tracking-wider uppercase"],
  ["USA Today", "text-xs font-extrabold tracking-wider uppercase"],
  ["WIRED", "text-xs font-extrabold tracking-wider uppercase"],
  ["Inc.", "font-serif"],
  ["Fast Company", ""],
  ["VentureBeat", ""],
  ["Financial Times", "text-[11px] font-bold tracking-wider uppercase"],
  ["The Wall Street Journal", "text-[11px] font-bold tracking-wider uppercase"],
  ["Vogue", "font-serif italic"],
];

export default function DigitalPrSection() {
  return (
    <section id="digital-pr" className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="Digital PR"
          title="Media placements that build real authority."
          className="mb-0"
        />
        <div className="mb-14 max-w-[640px]">
          <p className="text-[17px] leading-[1.7] text-ink-secondary">
            Digital PR is not just about press coverage — it&apos;s the foundation
            of entity recognition. When authoritative publications write about
            you, Google sees independent confirmation that you are a real,
            notable entity. Panel PR places editorial features and stories in
            top-tier magazines and publications worldwide.
          </p>
        </div>
        <div className="grid grid-cols-5 gap-4 max-[860px]:grid-cols-3 max-[540px]:grid-cols-2">
          {media.map(([name, style]) => (
            <div
              key={name}
              className="flex min-h-[72px] items-center justify-center rounded-2xl border border-line bg-surface px-5 py-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_12px_24px_-10px_rgb(109_40_217_/_0.1)]"
            >
              <span
                className={`whitespace-nowrap font-display text-[15px] font-bold tracking-tight text-ink-secondary ${style}`}
              >
                {name}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-[13px] italic text-muted">
          Publication availability varies. Placement is not guaranteed and
          depends on editorial standards, subject relevance and media interest.
        </p>
      </div>
    </section>
  );
}

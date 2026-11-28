import LinkButton from "@/components/LinkButton";
import SectionHeading from "@/components/SectionHeading";
import { bookingUrl } from "@/lib/site-content";

const basicFeatures = [
  [true, "Professional Google Knowledge Panel"],
  [true, "Knowledge Panel verification"],
  [false, "WikiGenius.org page"],
  [false, "en.Bhikitia.org page"],
  [false, "FoundersWiki.org wiki page"],
  [false, "EverybodyWiki wiki page"],
  [false, "Schema markup"],
  [false, "Wikidata entry"],
  [false, "Google Books listing"],
  [false, "Online presence build"],
  [false, "Monitoring & lifetime guarantee"],
];

const advancedFeatures = basicFeatures.map(([, label]) => [true, label]);

function PricingCard({ name, description, amount, features, recommended }) {
  return (
    <article
      className={`relative flex flex-col rounded-[32px] border-[1.5px] bg-surface p-11 max-sm:p-8 ${
        recommended
          ? "border-brand shadow-[0_0_0_1px_var(--brand),0_32px_64px_-20px_rgb(109_40_217_/_0.2)]"
          : "border-line"
      }`}
    >
      {recommended ? (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-5 py-1.5 text-xs font-bold tracking-wide text-brand-ink uppercase">
          Recommended
        </span>
      ) : null}
      <h3 className="mb-1 font-display text-[22px] font-bold">{name}</h3>
      <p className="mb-5 text-sm leading-snug text-muted">{description}</p>
      <p className="flex items-baseline">
        <span
          className={`font-display text-[56px] leading-none font-extrabold tracking-[-0.04em] ${
            recommended ? "text-brand" : "text-ink"
          }`}
        >
          {amount}
        </span>
        <span className="ml-1 text-[15px] font-medium text-muted">one-time</span>
      </p>
      <div className="my-6 h-px w-full bg-line" />
      <ul className="flex-1">
        {features.map(([included, label]) => (
          <li key={label} className="flex items-start gap-2.5 py-2 text-[15px]">
            <span
              aria-hidden="true"
              className={`w-5 shrink-0 text-center font-bold ${
                included ? "text-mint" : "text-muted opacity-50"
              }`}
            >
              {included ? "✓" : "✕"}
            </span>
            <span className={included ? "" : "text-muted opacity-60"}>
              {label}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-7 text-center">
        <LinkButton
          href={bookingUrl}
          variant={recommended ? "primary" : "secondary"}
          className="w-full"
          target="_blank"
          rel="noopener noreferrer"
        >
          {recommended
            ? "Get Your Knowledge Panel →"
            : "Choose Basic →"}
        </LinkButton>
        {recommended ? (
          <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-4 py-1.5 text-[13px] font-semibold text-accent-dark">
            🛡 Lifetime Guarantee Included
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default function PricingSection() {
  return (
    <section id="pricing" className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          centered
          label="Google Knowledge Panel Pricing"
          title="Transparent pricing. Premium results."
          description='Two clear packages for individuals. Choose the panel, or build the full authority behind it. No hidden fees. No "contact us for pricing."'
          className="mb-14"
          descriptionClassName="mx-auto"
        />
        <div className="mx-auto grid max-w-[900px] grid-cols-2 gap-7 max-[768px]:max-w-[440px] max-[768px]:grid-cols-1">
          <PricingCard
            name="Basic"
            description="Google Knowledge Panel creation and verification — the essential package."
            amount="$499"
            features={basicFeatures}
          />
          <PricingCard
            name="Advanced"
            description="Everything in Basic, plus a complete entity authority build with lifetime guarantee."
            amount="$799"
            features={advancedFeatures}
            recommended
          />
        </div>
        <p className="mx-auto mt-10 max-w-[600px] text-center text-sm leading-relaxed text-muted">
          Both packages are one-time payments. Google alone decides who gets a
          Knowledge Panel — we build the signals it relies on. The Advanced
          lifetime guarantee covers monitoring and rebuilding if anything
          changes.
        </p>
      </div>
    </section>
  );
}

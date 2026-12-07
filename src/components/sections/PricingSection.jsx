import LinkButton from "@/components/LinkButton";
import SectionHeading from "@/components/SectionHeading";
import { DEFAULT_HOME_CONTENT } from "@/lib/admin/home-content-shared";

function PricingCard({ plan, recommended, guaranteeLabel }) {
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
      <h3 className="mb-1 font-display text-[22px] font-bold">{plan.name}</h3>
      <p className="mb-5 text-sm leading-snug text-muted">{plan.description}</p>
      <p className="flex items-baseline">
        <span
          className={`font-display text-[56px] leading-[1.1] font-extrabold tracking-[-0.04em] tabular-nums ${
            recommended ? "text-brand" : "text-ink"
          }`}
        >
          {plan.amount}
        </span>
        <span className="ml-1 text-[15px] font-medium text-muted">
          {plan.billingLabel}
        </span>
      </p>
      <div className="my-6 h-px w-full bg-line" />
      <ul className="flex-1">
        {plan.features.map(({ id, included, label }) => (
          <li key={id} className="flex items-start gap-2.5 py-2 text-[15px]">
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
          href={plan.buttonHref}
          variant={recommended ? "primary" : "secondary"}
          className="w-full"
          target={plan.buttonHref.startsWith("https://") ? "_blank" : undefined}
          rel={
            plan.buttonHref.startsWith("https://")
              ? "noopener noreferrer"
              : undefined
          }
        >
          {plan.buttonLabel}
        </LinkButton>
        {recommended && guaranteeLabel ? (
          <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-4 py-1.5 text-[13px] font-semibold text-accent-dark">
            🛡 {guaranteeLabel}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default function PricingSection({
  content = DEFAULT_HOME_CONTENT.pricing,
}) {
  return (
    <section id="pricing" className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          centered
          label={content.label}
          title={content.title}
          description={content.description}
          className="mb-14"
          descriptionClassName="mx-auto"
        />
        <div className="mx-auto grid max-w-[900px] grid-cols-2 gap-7 max-[768px]:max-w-[440px] max-[768px]:grid-cols-1">
          {content.packages.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              recommended={content.recommendedPackage === plan.id}
              guaranteeLabel={content.guaranteeLabel}
            />
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-[600px] text-center text-sm leading-relaxed text-muted">
          {content.footnote}
        </p>
      </div>
    </section>
  );
}

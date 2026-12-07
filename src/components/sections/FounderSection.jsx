import Link from "next/link";
import LinkButton from "@/components/LinkButton";
import SectionHeading from "@/components/SectionHeading";

export default function FounderSection({ content }) {
  const external = content.primaryCtaHref.startsWith("https://");

  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading label={content.label} className="mb-6" />
        <div className="grid grid-cols-[auto_1fr] items-center gap-14 rounded-[32px] border border-line bg-surface p-14 max-[860px]:grid-cols-1 max-[860px]:gap-7 max-[860px]:p-9">
          <div className="font-display text-[clamp(5rem,12vw,8.75rem)] leading-[0.95] font-extrabold tracking-[-0.05em] text-brand">
            {content.stat}
            <span className="mt-3 block font-body text-[15px] leading-normal font-medium tracking-normal text-muted">
              {content.statLabel}
            </span>
          </div>
          <div>
            <h2 className="mb-3.5 text-balance font-display text-[clamp(1.75rem,3.5vw,2.625rem)] leading-[1.15] font-bold">
              {content.title}
            </h2>
            <p className="mb-6 max-w-[36em] leading-[1.7] text-ink-secondary">
              {content.description}
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton
                href={content.primaryCtaHref}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {content.primaryCtaLabel}
              </LinkButton>
              <Link
                href={content.secondaryCtaHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-transparent px-7 py-[14px] text-center text-[15px] leading-[1.15] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                {content.secondaryCtaLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

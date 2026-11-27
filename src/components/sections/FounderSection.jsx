import Link from "next/link";
import LinkButton from "@/components/LinkButton";
import SectionHeading from "@/components/SectionHeading";
import { bookingUrl } from "@/lib/site-content";

export default function FounderSection() {
  return (
    <section className="py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading label="The Founder" className="mb-6" />
        <div className="grid grid-cols-[auto_1fr] items-center gap-14 rounded-[32px] border border-line bg-surface p-14 max-[860px]:grid-cols-1 max-[860px]:gap-7 max-[860px]:p-9">
          <div className="font-display text-[clamp(5rem,12vw,8.75rem)] leading-[0.85] font-extrabold tracking-[-0.05em] text-brand">
            500+
            <span className="mt-3 block font-body text-[15px] leading-normal font-medium tracking-normal text-muted">
              Knowledge Panels delivered
            </span>
          </div>
          <div>
            <h2 className="mb-3.5 font-display text-[clamp(1.75rem,3.5vw,2.625rem)] leading-tight font-bold">
              Led by Shovon Ahmed
            </h2>
            <p className="mb-6 max-w-[36em] leading-[1.7] text-ink-secondary">
              Shovon Ahmed is the founder of Panel PR, established in 2024. He
              has personally helped over 500 founders, executives, creators,
              professionals and brands earn their Google Knowledge Panel. He
              works with clients across the UK, US, Middle East and South Asia,
              applying deep expertise in entity SEO, Knowledge Graph
              optimization and Digital PR strategy.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Talk to Shovon →
              </LinkButton>
              <Link
                href="/shovon-ahmed/"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-transparent px-7 py-[15px] text-[15px] leading-none font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Meet Shovon
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

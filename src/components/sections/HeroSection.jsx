import { Suspense } from "react";
import LinkButton from "@/components/LinkButton";
import { ArrowIcon } from "@/components/Icons";
import {
  DEFAULT_SITE_SETTINGS,
  getPublicSiteSettings,
} from "@/lib/admin/site-settings";
import { bookingUrl } from "@/lib/site-content";

const proof = [
  ["500+", "Knowledge Panels Delivered"],
  ["Global", "Clients Worldwide"],
  ["2024", "Founded"],
];

const facts = [
  ["Born", "Your city, country"],
  ["Founder of", "Your company"],
  ["Featured in", "Top publications"],
  ["Profiles", "Wikipedia, LinkedIn, X"],
];

function SocialMark({ label, children }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-secondary transition-colors hover:border-brand hover:bg-brand hover:text-brand-ink"
    >
      {children}
    </span>
  );
}

function KnowledgePanelCard() {
  return (
    <aside
      aria-label="Example Google Knowledge Panel"
      className="relative w-full max-w-[420px] justify-self-center rounded-[20px] border border-line bg-surface p-6 shadow-[0_40px_80px_-30px_rgb(109_40_217_/_0.2)] ring-1 ring-brand/5 max-[860px]:max-w-[360px]"
    >
      <div className="flex items-center gap-4 border-b border-line pb-[18px]">
        <div className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-light text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-8 w-8 fill-current opacity-90"
          >
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        </div>
        <div>
          <p className="font-display text-[22px] font-bold tracking-[-0.02em]">
            Your Name
          </p>
          <p className="mt-0.5 text-sm text-muted">Founder &amp; CEO</p>
        </div>
      </div>

      <ul className="mt-4">
        {facts.map(([label, value]) => (
          <li
            key={label}
            className="flex gap-3 border-b border-dashed border-line-light py-2.5 text-sm last:border-0"
          >
            <span className="min-w-[90px] font-medium text-muted">{label}</span>
            <span>{value}</span>
          </li>
        ))}
      </ul>

      <div className="mt-[18px] inline-flex items-center gap-2 text-[13px] font-semibold text-mint">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-mint text-[11px] text-white">
          ✓
        </span>
        Verified Knowledge Panel
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-line pt-4">
        <span className="mr-1 text-[13px] font-semibold text-muted">
          Profiles
        </span>
        <SocialMark label="LinkedIn">
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] fill-current">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </SocialMark>
        <SocialMark label="X">
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] fill-current">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
          </svg>
        </SocialMark>
        <SocialMark label="Instagram">
          <svg
            viewBox="0 0 24 24"
            className="h-[15px] w-[15px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
          </svg>
        </SocialMark>
      </div>
    </aside>
  );
}

function HeroContent({ settings }) {
  const highlightedSuffix = "Knowledge Panel.";
  const hasHighlightedSuffix = settings.heroTitle.endsWith(highlightedSuffix);

  return (
    <section
      id="top"
      className="py-[72px] pb-[88px] max-[860px]:py-10 max-[860px]:pb-[60px]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-[1.1fr_0.9fr] items-center gap-16 max-[860px]:grid-cols-1 max-[860px]:gap-12">
          <div>
            <h1 className="max-w-[12em] font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-none font-extrabold tracking-[-0.035em]">
              {hasHighlightedSuffix ? (
                <>
                  {settings.heroTitle.slice(0, -highlightedSuffix.length)}
                  {" "}
                  <span className="bg-gradient-to-r from-brand via-brand-light to-[#c084fc] bg-clip-text text-transparent">
                    {highlightedSuffix}
                  </span>
                </>
              ) : (
                settings.heroTitle
              )}
            </h1>
            <p className="my-6 mb-9 max-w-[32em] text-[clamp(1.0625rem,2vw,1.25rem)] leading-[1.65] text-ink-secondary">
              {settings.heroDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <LinkButton
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Book a Free Strategy Call <ArrowIcon />
              </LinkButton>
              <LinkButton href="/google-knowledge-panel-service/" variant="secondary">
                See Full Service Details
              </LinkButton>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-7">
              {proof.map(([value, label]) => (
                <div key={label} className="flex flex-col">
                  <span className="font-display text-[28px] font-extrabold tracking-[-0.03em] text-brand">
                    {value}
                  </span>
                  <span className="text-[13px] text-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <KnowledgePanelCard />
        </div>
      </div>
    </section>
  );
}

async function HeroContentData() {
  const settings = await getPublicSiteSettings();
  return <HeroContent settings={settings} />;
}

export default function HeroSection() {
  return (
    <Suspense fallback={<HeroContent settings={DEFAULT_SITE_SETTINGS} />}>
      <HeroContentData />
    </Suspense>
  );
}

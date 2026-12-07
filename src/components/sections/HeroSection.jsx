import LinkButton from "@/components/LinkButton";
import { ArrowIcon } from "@/components/Icons";

function SocialMark({ profile }) {
  const className =
    "grid h-9 w-9 place-items-center rounded-full border border-line text-xs font-bold text-ink-secondary transition-colors hover:border-brand hover:bg-brand hover:text-brand-ink";
  const mark = <span aria-hidden="true">{profile.mark}</span>;

  return profile.url ? (
    <a
      href={profile.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={profile.label}
      className={className}
    >
      {mark}
    </a>
  ) : (
    <span role="img" aria-label={profile.label} className={className}>
      {mark}
    </span>
  );
}

function KnowledgePanelCard({ panel }) {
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
            {panel.name}
          </p>
          <p className="mt-0.5 text-sm text-muted">{panel.role}</p>
        </div>
      </div>

      <ul className="mt-4">
        {panel.facts.map(({ id, label, value }) => (
          <li
            key={id}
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
        {panel.verificationLabel}
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-line pt-4">
        <span className="mr-1 text-[13px] font-semibold text-muted">
          {panel.profilesLabel}
        </span>
        {panel.socialProfiles.map((profile) => (
          <SocialMark key={profile.id} profile={profile} />
        ))}
      </div>
    </aside>
  );
}

export default function HeroSection({ content }) {
  return (
    <section
      id="top"
      className="py-[72px] pb-[88px] max-[860px]:py-10 max-[860px]:pb-[60px]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-[1.1fr_0.9fr] items-center gap-16 max-[860px]:grid-cols-1 max-[860px]:gap-12">
          <div>
            <h1 className="max-w-[12em] text-balance break-words font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.05] font-extrabold tracking-[-0.035em]">
              <span className="block">{content.heading}</span>
              <span className="text-gradient block bg-gradient-to-r from-brand via-brand-light to-[#c084fc]">
                {content.highlight}
              </span>
            </h1>
            <p className="my-6 mb-9 max-w-[32em] text-[clamp(1.0625rem,2vw,1.25rem)] leading-[1.65] text-ink-secondary">
              {content.description}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <LinkButton
                href={content.primaryCtaHref}
                target={content.primaryCtaHref.startsWith("https://") ? "_blank" : undefined}
                rel={
                  content.primaryCtaHref.startsWith("https://")
                    ? "noopener noreferrer"
                    : undefined
                }
              >
                {content.primaryCtaLabel} <ArrowIcon />
              </LinkButton>
              <LinkButton
                href={content.secondaryCtaHref}
                variant="secondary"
                target={content.secondaryCtaHref.startsWith("https://") ? "_blank" : undefined}
                rel={
                  content.secondaryCtaHref.startsWith("https://")
                    ? "noopener noreferrer"
                    : undefined
                }
              >
                {content.secondaryCtaLabel}
              </LinkButton>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-7">
              {content.proof.map(({ id, value, label }) => (
                <div key={id} className="flex flex-col">
                  <span className="font-display text-[28px] font-extrabold tracking-[-0.03em] text-brand">
                    {value}
                  </span>
                  <span className="text-[13px] text-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <KnowledgePanelCard panel={content.panel} />
        </div>
      </div>
    </section>
  );
}

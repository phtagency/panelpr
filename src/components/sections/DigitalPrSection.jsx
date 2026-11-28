import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function PublicationLogo({ publication }) {
  const contents = (
    <>
      {publication.logoUrl ? (
        <Image
          src={publication.logoUrl}
          alt=""
          width={150}
          height={54}
          unoptimized
          className="max-h-12 max-w-full object-contain transition duration-300 group-hover:scale-95 group-hover:opacity-20"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-surface-alt font-display text-lg font-extrabold text-ink-secondary transition duration-300 group-hover:scale-90 group-hover:opacity-20"
        >
          {initials(publication.name)}
        </span>
      )}
      <span className="absolute inset-2 grid place-items-center translate-y-2 rounded-xl bg-brand px-2 text-center font-display text-sm font-bold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        {publication.name}
      </span>
    </>
  );

  const className =
    "group relative flex min-h-[88px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface px-5 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_12px_24px_-10px_rgb(109_40_217_/_0.1)]";

  return publication.url ? (
    <a
      href={publication.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${publication.name}`}
      className={className}
    >
      {contents}
    </a>
  ) : (
    <div role="img" aria-label={publication.name} className={className}>
      {contents}
    </div>
  );
}

export default function DigitalPrSection({ content }) {
  return (
    <section id="digital-pr" className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label={content.label}
          title={content.title}
          className="mb-0"
        />
        <div className="mb-14 max-w-[640px]">
          <p className="text-[17px] leading-[1.7] text-ink-secondary">
            {content.description}
          </p>
        </div>
        <div className="grid grid-cols-5 gap-4 max-[860px]:grid-cols-3 max-[540px]:grid-cols-2">
          {content.media.map((publication) => (
            <PublicationLogo key={publication.id} publication={publication} />
          ))}
        </div>
        <p className="mt-6 text-center text-[13px] italic text-muted">
          {content.disclaimer}
        </p>
      </div>
    </section>
  );
}

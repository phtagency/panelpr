export default function SectionHeading({
  label,
  title = null,
  description = null,
  centered = false,
  className = "",
  descriptionClassName = "",
}) {
  return (
    <header
      className={`${centered ? "mx-auto max-w-[640px] text-center" : ""} ${className}`}
    >
      <p
        className={`mb-3 inline-flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.08em] text-brand uppercase ${
          centered ? "justify-center" : ""
        }`}
      >
        <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand" />
        {label}
      </p>
      {title ? (
        <h2 className="mb-4 max-w-[16em] text-balance break-words font-display text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.12] font-extrabold tracking-[-0.025em]">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p
          className={`mb-12 max-w-[38em] text-lg leading-[1.65] text-ink-secondary ${descriptionClassName}`}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}

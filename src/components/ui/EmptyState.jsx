export default function EmptyState({
  icon: Icon = null,
  title,
  description = null,
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line px-6 py-12 text-center">
      {Icon ? (
        <span
          className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand-light"
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
      ) : null}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

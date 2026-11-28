export default function MetricCard({ label, value, hint, icon: Icon, tone = "brand" }) {
  const iconTone =
    tone === "success"
      ? "bg-success-bg text-success border-success/20"
      : tone === "warning"
        ? "bg-warning-bg text-warning border-warning/20"
        : tone === "danger"
          ? "bg-danger-bg text-danger border-danger/20"
          : "bg-brand/10 text-brand-light border-brand/20";

  return (
    <div className="rounded-card border border-line bg-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </p>
        {Icon ? (
          <span
            className={`grid h-8 w-8 place-items-center rounded-lg border ${iconTone}`}
            aria-hidden="true"
          >
            <Icon size={15} />
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

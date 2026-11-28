const tones = {
  neutral: "border-line bg-surface-alt text-ink-secondary",
  brand: "border-brand/25 bg-brand/10 text-brand-light",
  success: "border-success/25 bg-success-bg text-success",
  warning: "border-warning/25 bg-warning-bg text-warning",
  danger: "border-danger/25 bg-danger-bg text-danger",
};

export default function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tones[tone] ?? tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

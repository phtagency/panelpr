import { AlertTriangle, CircleCheck, Info } from "lucide-react";

const tones = {
  info: {
    wrapper: "border-line-strong bg-info-bg/40 text-ink-secondary",
    icon: "text-info",
    Icon: Info,
  },
  success: {
    wrapper: "border-success/30 bg-success-bg text-ink-secondary",
    icon: "text-success",
    Icon: CircleCheck,
  },
  warning: {
    wrapper: "border-warning/30 bg-warning-bg text-ink-secondary",
    icon: "text-warning",
    Icon: AlertTriangle,
  },
  danger: {
    wrapper: "border-danger/30 bg-danger-bg text-ink-secondary",
    icon: "text-danger",
    Icon: AlertTriangle,
  },
};

export default function Alert({ tone = "info", title = null, children, action = null }) {
  const config = tones[tone] ?? tones.info;
  const Icon = config.Icon;

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-control border p-4 ${config.wrapper}`}
    >
      <Icon size={17} className={`mt-0.5 shrink-0 ${config.icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-semibold text-ink">{title}</p> : null}
        {children ? (
          <div className={`text-xs leading-relaxed ${title ? "mt-1" : ""}`}>{children}</div>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

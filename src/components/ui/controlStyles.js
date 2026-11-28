const variants = {
  primary: "bg-brand text-brand-ink hover:bg-brand-light",
  secondary:
    "border border-line bg-transparent text-ink-secondary hover:border-brand/50 hover:text-ink",
  ghost: "text-ink-secondary hover:bg-white/[0.05] hover:text-ink",
  danger: "border border-danger/40 text-danger hover:bg-danger-bg",
};

const sizes = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

export function controlStyles({ variant = "primary", size = "md", className = "" } = {}) {
  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size] ?? sizes.md} ${variants[variant] ?? variants.primary} ${className}`;
}

const variants = {
  primary:
    "bg-brand text-brand-ink shadow-[0_4px_16px_-4px_rgb(109_40_217_/_0.4)] hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-[0_8px_24px_-6px_rgb(109_40_217_/_0.5)]",
  secondary:
    "border border-line bg-transparent text-ink hover:border-brand hover:text-brand",
  gold: "bg-accent font-bold text-[#1a1200] shadow-[0_4px_16px_-4px_rgb(245_158_11_/_0.4)] hover:-translate-y-0.5 hover:bg-accent-dark",
};

export default function LinkButton({
  href,
  variant = "primary",
  small = false,
  className = "",
  children,
  ...props
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-[14px] text-center text-[15px] leading-[1.15] font-semibold transition-all duration-200 ${
        small ? "px-[22px] py-[10px] text-sm" : ""
      } ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}

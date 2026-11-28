export default function Card({
  as: Component = "section",
  padded = true,
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`rounded-card border border-line bg-panel ${padded ? "p-5 sm:p-6" : ""} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

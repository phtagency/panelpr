export default function Card({
  as = "section",
  padded = true,
  className = "",
  children,
  ...props
}) {
  const Component = /** @type {any} */ (as);

  return (
    <Component
      className={`rounded-card border border-line bg-panel ${padded ? "p-5 sm:p-6" : ""} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

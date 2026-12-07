import Link from "next/link";
import { controlStyles } from "./controlStyles";

/**
 * Deliberately a Server Component: pages and panels can pass generated
 * `next/link` targets without crossing a client boundary.
 */
export default function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  icon: Icon = null,
  className = "",
  external = false,
  children,
  ...props
}) {
  const classes = controlStyles({ variant, size, className });
  const content = (
    <>
      {Icon ? <Icon size={16} aria-hidden="true" /> : null}
      {children}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        className={classes}
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {content}
    </Link>
  );
}

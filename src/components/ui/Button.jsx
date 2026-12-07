"use client";

import { LoaderCircle } from "lucide-react";
import { controlStyles } from "./controlStyles";

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon = null,
  className = "",
  children = null,
  ...props
}) {
  return (
    <button
      type="button"
      aria-busy={loading || undefined}
      className={controlStyles({ variant, size, className })}
      {...props}
    >
      {loading ? (
        <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={16} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}


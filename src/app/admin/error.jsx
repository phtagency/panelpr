"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";

export default function AdminError({ error, reset }) {
  useEffect(() => {
    console.error("Admin dashboard error:", error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="w-full max-w-lg rounded-card border border-line bg-panel p-6 text-center sm:p-8">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-danger/30 bg-danger-bg text-danger">
          <AlertTriangle size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-xl font-bold">This panel could not load</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Something went wrong while preparing the dashboard. Trying again usually
          fixes it; if it keeps failing, contact the site administrator.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>Try again</Button>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-control border border-line px-4 text-sm font-semibold text-ink-secondary transition hover:border-brand/50 hover:text-ink"
          >
            Back to overview
          </Link>
        </div>
      </div>
    </div>
  );
}

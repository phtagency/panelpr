import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import ButtonLink from "@/components/ui/ButtonLink";
import Card from "@/components/ui/Card";

export const metadata = { title: "Access not available" };

export default function AdminNoAccessPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Card className="w-full max-w-xl text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-brand/25 bg-brand/10 text-brand-light">
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold">
          You don&apos;t have dashboard access yet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your Google account is registered, but an administrator needs to grant
          you editor or admin access before you can use the dashboard.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Send your sign-in email to the site administrator and try again once
          your role has been updated.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/admin">Check again</ButtonLink>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-control border border-line px-4 text-sm font-semibold text-ink-secondary transition hover:border-brand/50 hover:text-ink"
          >
            Back to panelpr.com
          </Link>
        </div>
      </Card>
    </div>
  );
}

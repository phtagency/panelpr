import Link from "next/link";

export const metadata = {
  title: "Access not available | Panel PR",
  robots: { index: false, follow: false },
};

export default function AdminAccessPage() {
  return (
    <main className="admin-shell grid min-h-screen place-items-center bg-page px-6 py-16 text-ink">
      <section className="w-full max-w-lg rounded-3xl border border-line bg-surface p-8 text-center shadow-sm sm:p-10">
        <p className="text-sm font-semibold text-brand">Panel PR dashboard</p>
        <h1 className="mt-3 font-display text-3xl font-bold">
          You don’t have dashboard access yet
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Your Google account has been registered. An administrator needs to
          assign you editor or admin access before you can enter the dashboard.
        </p>
        <Link
          href="/admin"
          className="mt-7 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          Return to sign in
        </Link>
      </section>
    </main>
  );
}

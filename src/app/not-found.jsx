import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "Page not found | Panel PR",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="text-sm font-semibold text-brand">Error 404</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
          The link may be out of date, or the article may have been renamed. The
          blog index lists everything that is currently published.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-brand-ink transition hover:bg-brand-dark"
          >
            Back to home
          </Link>
          <Link
            href="/blog"
            className="inline-flex h-11 items-center rounded-full border border-line px-6 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            Browse the blog
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

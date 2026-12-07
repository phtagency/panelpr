import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import LinkButton from "@/components/LinkButton";
import ThemeToggle from "@/components/ThemeToggle";
import {
  DEFAULT_SITE_SETTINGS,
  getPublicSiteSettings,
} from "@/lib/admin/site-settings";
import { bookingUrl } from "@/lib/site-content";

const links = [
  ["Home", "/"],
  ["Blog", "/blog"],
  ["Services", "/#services"],
  ["Pricing", "/#pricing"],
  ["Case Studies", "/#cases"],
  ["FAQ", "/#faq"],
];

function SiteHeaderContent({ settings }) {
  return (
    <header className="sticky top-0 z-50 border-b border-line-light bg-page/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1200px] px-6">
        <nav
          aria-label="Main navigation"
          className="flex items-center justify-between py-4"
        >
          <Link
            href="/"
            aria-label={`${settings.siteName} — Home`}
            className="flex items-center gap-2.5"
          >
            <Image
              src={settings.logoUrl}
              alt={`${settings.siteName} logo`}
              width={36}
              height={36}
              className="rounded-[10px]"
              priority
              unoptimized
            />
            <span className="font-display text-xl font-bold tracking-[-0.03em]">
              {settings.siteName}
            </span>
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-alt hover:text-ink"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/check-knowledge-panel"
              aria-label="Check your Google Knowledge Panel"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand-bg px-3 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand/10"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              {/* Label from lg: keeps the md row from overflowing on tablets. */}
              <span className="hidden lg:inline">Check your panel</span>
            </Link>
            <ThemeToggle />
            <LinkButton
              href={bookingUrl}
              small
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a Free Call
            </LinkButton>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <details className="relative">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-line text-ink [&::-webkit-details-marker]:hidden">
                <span className="sr-only">Open navigation menu</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </summary>
              <div className="absolute right-0 mt-3 flex w-64 flex-col gap-1 rounded-2xl border border-line bg-surface p-3 shadow-xl">
                {links.map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface-alt hover:text-ink"
                  >
                    {label}
                  </Link>
                ))}
                <Link
                  href="/check-knowledge-panel"
                  className="mt-1 flex items-center gap-2 rounded-lg border border-brand/35 bg-brand-bg px-3 py-2.5 text-sm font-semibold text-brand"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  Check your Google Knowledge Panel
                </Link>
                <LinkButton
                  href={bookingUrl}
                  small
                  className="mt-1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book a Free Call
                </LinkButton>
              </div>
            </details>
          </div>
        </nav>
      </div>
    </header>
  );
}

async function SiteHeaderData() {
  const settings = await getPublicSiteSettings();
  return <SiteHeaderContent settings={settings} />;
}

export default function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderContent settings={DEFAULT_SITE_SETTINGS} />}>
      <SiteHeaderData />
    </Suspense>
  );
}

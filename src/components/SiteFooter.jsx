import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DEFAULT_SITE_SETTINGS,
  getPublicSiteSettings,
} from "@/lib/admin/site-settings";
import { bookingUrl } from "@/lib/site-content";

const links = [
  ["Home", "/"],
  ["Blog", "/blog"],
  ["Panel Check", "/check-knowledge-panel"],
  ["Services", "/google-knowledge-panel-service/"],
  ["Founder", "/shovon-ahmed/"],
  ["Pricing", "/#pricing"],
  ["Contact", bookingUrl],
];

function SiteFooterContent({ settings }) {
  return (
    <footer className="mt-24 border-t border-line py-12 max-md:mt-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/"
              aria-label={settings.siteName}
              className="flex items-center gap-2.5"
            >
              <Image
                src={settings.logoUrl}
                alt={`${settings.siteName} logo`}
                width={28}
                height={28}
                className="rounded-lg"
                unoptimized
              />
              <span className="font-display text-[17px] font-bold tracking-tight">
                {settings.siteName}
              </span>
            </Link>
            <span className="text-sm text-muted">
              © {settings.siteName} Ltd. Founded 2024 by Shovon Ahmed.
            </span>
          </div>
          <nav aria-label="Footer navigation" className="flex gap-5">
            {links.map(([label, href]) =>
              href.startsWith("http") ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted transition-colors hover:text-brand"
                >
                  {label}
                </a>
              ) : (
                <Link
                  key={label}
                  href={href}
                  className="text-sm text-muted transition-colors hover:text-brand"
                >
                  {label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </div>
    </footer>
  );
}

async function SiteFooterData() {
  const settings = await getPublicSiteSettings();
  return <SiteFooterContent settings={settings} />;
}

export default function SiteFooter() {
  return (
    <Suspense fallback={<SiteFooterContent settings={DEFAULT_SITE_SETTINGS} />}>
      <SiteFooterData />
    </Suspense>
  );
}

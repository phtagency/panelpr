import Image from "next/image";
import Link from "next/link";
import { bookingUrl } from "@/lib/site-content";

const links = [
  ["Home", "/"],
  ["Services", "/google-knowledge-panel-service/"],
  ["Founder", "/shovon-ahmed/"],
  ["Pricing", "/#pricing"],
  ["Contact", bookingUrl],
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line py-12 max-md:mt-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/"
              aria-label="Panel PR"
              className="flex items-center gap-2.5"
            >
              <Image
                src="/images/logo-icon.png"
                alt=""
                width={28}
                height={28}
                className="rounded-lg"
              />
              <span className="font-display text-[17px] font-bold tracking-tight">
                Panel PR
              </span>
            </Link>
            <span className="text-sm text-muted">
              © 2026 Panel PR Ltd. Founded 2024 by Shovon Ahmed.
            </span>
          </div>
          <nav aria-label="Footer navigation" className="flex gap-5">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                target={label === "Contact" ? "_blank" : undefined}
                rel={label === "Contact" ? "noopener noreferrer" : undefined}
                className="text-sm text-muted transition-colors hover:text-brand"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

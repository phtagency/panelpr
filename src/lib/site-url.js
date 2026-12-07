/**
 * Canonical origin for the site. Set NEXT_PUBLIC_SITE_URL on previews so
 * canonical tags, the sitemap and JSON-LD never point at the wrong host.
 */
export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const value =
    typeof configured === "string" && configured.trim()
      ? configured.trim()
      : "https://panelpr.com";

  return value.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/") {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalised}`;
}

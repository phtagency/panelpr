export const DEFAULT_SITE_SETTINGS = Object.freeze({
  siteName: "Panel PR",
  logoUrl: "/images/logo-icon.png",
  heroTitle: "Your Name Deserves a Knowledge Panel.",
  heroDescription:
    "Panel PR builds your Google Knowledge Panel and amplifies your authority with Digital PR placements in top-tier publications — so when people search your name, they see credibility.",
  browserTitle: "Panel PR | Google Knowledge Panel & Digital PR Agency",
  metaDescription:
    "Panel PR builds Google Knowledge Panels and places Digital PR in top-tier publications. 500+ Knowledge Panels delivered. Founded by Shovon Ahmed in 2024. Plans from $499.",
});

// Server-side hard limits and the recommended ranges shown in the dashboard.
export const SITE_SETTING_LIMITS = Object.freeze({
  siteName: 80,
  logoUrl: 2048,
  heroTitle: 180,
  heroDescription: 500,
  browserTitle: 160,
  metaDescription: 320,
});

export const SITE_SETTING_RECOMMENDATIONS = Object.freeze({
  siteName: 40,
  heroTitle: 70,
  heroDescription: 220,
  browserTitle: 60,
  metaDescription: 160,
});

export const SITE_SETTING_FIELDS = Object.freeze(
  Object.keys(DEFAULT_SITE_SETTINGS),
);

export function isValidLogoUrl(value) {
  if (typeof value !== "string" || !value) return false;

  if (value.startsWith("/") && !value.startsWith("//")) {
    return !value.includes("\\") && !value.includes("..");
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function mergeSiteSettings(input) {
  return { ...DEFAULT_SITE_SETTINGS, ...(input ?? {}) };
}

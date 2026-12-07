import { Suspense } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  getSiteSettingsWithMeta,
} from "@/lib/admin/site-settings";
import { getSiteUrl } from "@/lib/site-url";

/**
 * Converts a display price such as "$499" or "1,200 USD" into a schema.org
 * numeric price, so offers always match what the dashboard publishes.
 */
function numericPrice(amount) {
  const digits = String(amount ?? "").replace(/[^0-9.]/g, "");
  return digits || undefined;
}

function buildOffers(settings) {
  const packages = settings.homeContent?.pricing?.packages ?? [];

  return packages
    .filter((item) => numericPrice(item.amount))
    .map((item) => ({
      "@type": "Offer",
      name: item.name,
      price: numericPrice(item.amount),
      priceCurrency: "USD",
      description: item.description || item.name,
      url: item.buttonHref || getSiteUrl(),
    }));
}

function buildSocialProfiles(settings) {
  const profiles = settings.homeContent?.hero?.panel?.socialProfiles ?? [];
  return profiles
    .map((profile) => profile?.url)
    .filter((url) => typeof url === "string" && url.startsWith("https://"));
}

function buildStructuredData({ settings, updatedAt }) {
  const siteUrl = getSiteUrl();
  // Only state a modification date when the dashboard actually recorded one —
  // asking for the current time during prerendering is not allowed, and an
  // invented date is worse than no date.
  const dateModified =
    typeof updatedAt === "string" && updatedAt ? updatedAt.slice(0, 10) : null;
  const offers = buildOffers(settings);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#org`,
        name: settings.siteName,
        legalName: settings.siteName,
        url: `${siteUrl}/`,
        logo: `${siteUrl}${settings.logoUrl.startsWith("/") ? settings.logoUrl : ""}`,
        foundingDate: "2024",
        founder: { "@id": `${siteUrl}/#shovon` },
        description: settings.metaDescription,
        knowsAbout: [
          "Google Knowledge Panel",
          "Digital PR",
          "Knowledge Graph",
          "Entity SEO",
          "Wikidata",
          "Schema markup",
          "Online reputation management",
          "Media placement",
        ],
        areaServed: "Worldwide",
        sameAs: buildSocialProfiles(settings),
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#shovon`,
        name: "Shovon Ahmed",
        jobTitle: "Founder",
        worksFor: { "@id": `${siteUrl}/#org` },
        knowsAbout: [
          "Google Knowledge Panel",
          "Knowledge Graph",
          "Entity SEO",
          "Wikidata",
          "Schema markup",
          "Digital PR",
          "Online reputation management",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: settings.siteName,
        publisher: { "@id": `${siteUrl}/#org` },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#homepage`,
        url: `${siteUrl}/`,
        name: settings.browserTitle,
        description: settings.metaDescription,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#org` },
        ...(dateModified ? { dateModified } : {}),
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#kp-service`,
        name: "Google Knowledge Panel Service",
        serviceType:
          "Google Knowledge Panel creation, claiming, optimization and recovery",
        provider: { "@id": `${siteUrl}/#org` },
        areaServed: "Worldwide",
        description:
          "Panel PR creates, claims, optimizes and recovers Google Knowledge Panels by building the entity signals Google relies on.",
        url: `${siteUrl}/google-knowledge-panel-service/`,
        ...(offers.length ? { offers } : {}),
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#pr-service`,
        name: "Digital PR Service",
        serviceType: "Digital PR and media placements",
        provider: { "@id": `${siteUrl}/#org` },
        areaServed: "Worldwide",
        description:
          "Panel PR places editorial features and PR stories in top-tier magazines and publications worldwide.",
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: (settings.homeContent?.faq?.items ?? []).map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}

function StructuredDataScript({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

async function StructuredDataFromSettings() {
  const { settings, updatedAt } = await getSiteSettingsWithMeta();
  return <StructuredDataScript data={buildStructuredData({ settings, updatedAt })} />;
}

export default function StructuredData() {
  return (
    <Suspense
      fallback={
        <StructuredDataScript
          data={buildStructuredData({
            settings: DEFAULT_SITE_SETTINGS,
            updatedAt: null,
          })}
        />
      }
    >
      <StructuredDataFromSettings />
    </Suspense>
  );
}

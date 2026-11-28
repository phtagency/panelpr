import { Suspense } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  getPublicSiteSettings,
} from "@/lib/admin/site-settings";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://panelpr.com/#org",
      name: "Panel PR",
      legalName: "Panel PR Ltd.",
      url: "https://panelpr.com/",
      foundingDate: "2024",
      founder: { "@id": "https://panelpr.com/#shovon" },
      description:
        "Panel PR is a Digital PR agency specializing in Google Knowledge Panel creation and media placements in top-tier publications worldwide.",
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
      sameAs: [],
    },
    {
      "@type": "Person",
      "@id": "https://panelpr.com/#shovon",
      name: "Shovon Ahmed",
      jobTitle: "Founder",
      worksFor: { "@id": "https://panelpr.com/#org" },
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
      "@id": "https://panelpr.com/#website",
      url: "https://panelpr.com/",
      name: "Panel PR",
      publisher: { "@id": "https://panelpr.com/#org" },
    },
    {
      "@type": "WebPage",
      "@id": "https://panelpr.com/#homepage",
      url: "https://panelpr.com/",
      name: "Panel PR | Google Knowledge Panel & Digital PR Agency",
      isPartOf: { "@id": "https://panelpr.com/#website" },
      about: { "@id": "https://panelpr.com/#org" },
      dateModified: "2026-11-22",
    },
    {
      "@type": "Service",
      "@id": "https://panelpr.com/#kp-service",
      name: "Google Knowledge Panel Service",
      serviceType:
        "Google Knowledge Panel creation, claiming, optimization and recovery",
      provider: { "@id": "https://panelpr.com/#org" },
      areaServed: "Worldwide",
      description:
        "Panel PR creates, claims, optimizes and recovers Google Knowledge Panels by building the entity signals Google relies on.",
      url: "https://panelpr.com/google-knowledge-panel-service/",
      offers: [
        {
          "@type": "Offer",
          name: "Basic Google Knowledge Panel",
          price: "499",
          priceCurrency: "USD",
          description:
            "Professional Google Knowledge Panel creation and verification.",
        },
        {
          "@type": "Offer",
          name: "Advanced Google Knowledge Panel",
          price: "799",
          priceCurrency: "USD",
          description:
            "Full authority build including wiki pages, Wikidata, schema markup, Google Books, online presence build and lifetime guarantee.",
        },
      ],
    },
    {
      "@type": "Service",
      "@id": "https://panelpr.com/#pr-service",
      name: "Digital PR Service",
      serviceType: "Digital PR and media placements",
      provider: { "@id": "https://panelpr.com/#org" },
      areaServed: "Worldwide",
      description:
        "Panel PR places editorial features and PR stories in top-tier magazines and publications worldwide.",
    },
    { "@type": "FAQPage", mainEntity: [] },
  ],
};

function StructuredDataContent({ settings }) {
  const dynamicStructuredData = {
    ...structuredData,
    "@graph": structuredData["@graph"].map((item) => {
      if (item["@type"] === "Organization") {
        return { ...item, name: settings.siteName };
      }

      if (item["@type"] === "WebSite") {
        return { ...item, name: settings.siteName };
      }

      if (item["@type"] === "WebPage") {
        return { ...item, name: settings.browserTitle };
      }

      if (item["@type"] === "FAQPage") {
        return {
          ...item,
          mainEntity: settings.homeContent.faq.items.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        };
      }

      return item;
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(dynamicStructuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}

async function StructuredDataFromSettings() {
  const settings = await getPublicSiteSettings();
  return <StructuredDataContent settings={settings} />;
}

export default function StructuredData() {
  return (
    <Suspense
      fallback={<StructuredDataContent settings={DEFAULT_SITE_SETTINGS} />}
    >
      <StructuredDataFromSettings />
    </Suspense>
  );
}

import FinalCtaSection from "@/components/sections/FinalCtaSection";
import FaqSection from "@/components/sections/FaqSection";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { bookingUrl } from "@/lib/site-content";
import { getSiteUrl } from "@/lib/site-url";
import PanelChecker from "./PanelChecker";

const pageDescription =
  "Free instant check: search your name or brand and see whether Google already has a Knowledge Graph entity for you — the foundation of every Google Knowledge Panel. No signup, nothing stored.";

export const metadata = {
  title: "Check Your Google Knowledge Panel — Free Entity Check | Panel PR",
  description: pageDescription,
  alternates: { canonical: "/check-knowledge-panel" },
  openGraph: {
    type: "website",
    url: "/check-knowledge-panel",
    title: "Check your Google Knowledge Panel in seconds",
    description: pageDescription,
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Check your Google Knowledge Panel in seconds",
    description: pageDescription,
    images: ["/opengraph-image"],
  },
};

const steps = [
  {
    id: "search",
    title: "Search your name",
    description:
      "We query Google's public Knowledge Graph Search API with the exact name people type into Google.",
  },
  {
    id: "entity",
    title: "Read the entity",
    description:
      "Google answers with an entity ID (like /m/0dl567), its type, an image, a description and the article it is drawn from.",
  },
  {
    id: "signals",
    title: "Check the signals",
    description:
      "A panel needs an entity plus corroborating sources: Wikipedia, Wikidata, verified profiles and press coverage.",
  },
  {
    id: "panel",
    title: "See the live panel",
    description:
      "Open the match in Google Search. If a panel is drawn it appears on the right; if not, we tell you what is missing.",
  },
];

const faq = {
  label: "Panel check",
  title: "What the result actually means",
  description:
    "A Knowledge Graph entity is necessary but not sufficient — Google still decides whether to draw a panel. Here is how to read each outcome.",
  items: [
    {
      id: "found",
      question: "An entity was found — does that mean I have a Knowledge Panel?",
      answer:
        "Not necessarily. A Knowledge Graph entity is the data Google holds about you; a Knowledge Panel is the box Google chooses to display for a search. Most entities with a description, an image and a Wikipedia article do show a panel, but Google always makes the final call.",
    },
    {
      id: "not-found",
      question: "No entity was found. Why?",
      answer:
        "The most common reasons are an unusual spelling, a name shared with a much stronger entity (so Google merges or suppresses it), or too few independent sources. Try your exact professional name, a company name, or an alternative spelling before drawing conclusions.",
    },
    {
      id: "wiki",
      question: "Why do Wikipedia and Wikidata matter?",
      answer:
        "They are the strongest independent signals of notability. When a Wikipedia article maps to a Wikidata item that carries your Google entity ID, Google has confirmation that the entity is real and referenced elsewhere — exactly the combination our service builds.",
    },
    {
      id: "types",
      question: "What do the entity types mean?",
      answer:
        "They are the schema.org types Google assigns, such as Person, Organization or CreativeWork. If your name resolves to the wrong type — for example a book instead of a person — that is a signal conflict worth fixing before expecting a panel.",
    },
    {
      id: "free",
      question: "Is this check free, and is my data stored?",
      answer:
        "Yes, it is free and read-only. We call Google's public Knowledge Graph API on your behalf, show the response, and do not store your search or create an account. Requests are rate-limited per device to protect the shared API quota.",
    },
    {
      id: "next",
      question: "The check shows gaps — what happens next?",
      answer:
        "That is what Panel PR does. We audit the entity signals, build the missing sources (wiki pages, Wikidata, schema markup, press placements) and then claim and optimise the panel. Book a free strategy call and we will walk through your result.",
    },
  ],
};

function structuredData() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/check-knowledge-panel`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}/#app`,
        name: "Google Knowledge Panel Checker",
        url: pageUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        description: pageDescription,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        provider: { "@id": `${siteUrl}/#org` },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}/#faq`,
        mainEntity: faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Check your Knowledge Panel",
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export default function CheckKnowledgePanelPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />

      <main>
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-10 sm:pt-20">
          <div className="max-w-[760px]">
            <p className="mb-4 inline-flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand">
              <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand" />
              Free panel check
            </p>
            <h1 className="text-balance break-words font-display text-[clamp(2.25rem,5.5vw,3.75rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">
              Check your Google Knowledge Panel
            </h1>
            <p className="mt-5 max-w-[42em] text-lg leading-[1.7] text-ink-secondary">
              Type the name people search for. In one second you will see whether
              Google already holds a Knowledge Graph entity for you — the data every
              Knowledge Panel is drawn from — plus the signals that are still missing.
            </p>
          </div>

          <div className="mt-9">
            <PanelChecker bookingUrl={bookingUrl} />
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-6 py-16 sm:py-20">
          <SectionHeading
            label="How it works"
            title="Four steps, one honest answer"
            description="This is the same data Google uses, read directly from its Knowledge Graph — no black box, no account, no sales gate."
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                key={step.id}
                className="rounded-3xl border border-line bg-surface p-6"
              >
                <span className="mb-3 block font-display text-[32px] leading-[1.1] font-extrabold tracking-[-0.03em] tabular-nums text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mb-2 font-display text-lg font-bold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <FaqSection content={faq} />

        <div className="pt-16 sm:pt-20">
          <FinalCtaSection
            content={{
              title: "Want us to do the check and the fix?",
              description:
                "Send us the result — or just your name. We will audit every entity signal and show you exactly what stands between you and a Knowledge Panel.",
              buttons: [
                {
                  id: "book",
                  label: "Book a Free Strategy Call",
                  href: bookingUrl,
                  style: "primary",
                },
                {
                  id: "service",
                  label: "See the service",
                  href: "/google-knowledge-panel-service/",
                  style: "secondary",
                },
              ],
            }}
          />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}


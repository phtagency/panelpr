import Image from "next/image";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SectionHeading from "@/components/SectionHeading";
import CaseStudiesSection from "@/components/sections/CaseStudiesSection";
import FinalCtaSection from "@/components/sections/FinalCtaSection";
import PricingSection from "@/components/sections/PricingSection";
import LinkButton from "@/components/LinkButton";
import { bookingUrl } from "@/lib/site-content";

const whatsappUrl = "https://wa.me/message/EM4EVKXATSS3M1";
const serviceUrl = "https://panelpr.com/google-knowledge-panel-service/";

const serviceJobs = [
  {
    title: "Create",
    description:
      "We build trusted sources, Wikidata entries, schema markup and profiles that help Google recognize you as a distinct entity.",
  },
  {
    title: "Claim",
    description:
      "When a panel exists, we guide you through Google's verification process so you can be confirmed as its authorized owner.",
  },
  {
    title: "Optimize",
    description:
      "We help correct the description, image, facts and profile links so your Knowledge Panel is accurate and complete.",
  },
  {
    title: "Recover",
    description:
      "If a panel is wrong, merged with someone else or removed, we trace conflicting signals and work to rebuild them.",
  },
];

const processSteps = [
  [
    "Audit",
    "We check what Google knows about you and identify where facts conflict.",
  ],
  [
    "Build Sources",
    "Wiki pages, magazine PR and Google Books create independent references.",
  ],
  [
    "Connect Data",
    "Schema markup and Wikidata tie those references back to one entity.",
  ],
  [
    "Verify & Monitor",
    "We help claim the panel, address errors and monitor it over time.",
  ],
];

const serviceFaqItems = [
  {
    question: "What is a Google Knowledge Panel?",
    answer:
      "A Google Knowledge Panel is an information box that appears in Google Search results when people search for a recognized person, company, organization or other entity. It displays key information collected from trusted sources across the web.",
  },
  {
    question: "How can I get a Google Knowledge Panel?",
    answer:
      "You can build your online presence through credible media coverage, authoritative websites, consistent public information, structured data and recognized profiles. Google independently determines whether an entity qualifies for a Knowledge Panel.",
  },
  {
    question: "Can anyone get a Google Knowledge Panel?",
    answer:
      "Not everyone automatically qualifies. Google generally creates Knowledge Panels for entities it recognizes as notable or sufficiently established through reliable information available online.",
  },
  {
    question: "How long does it take to get a Google Knowledge Panel?",
    answer:
      "There is no fixed timeline. It can take weeks or months, depending on your existing online presence, public recognition, media coverage and the availability of reliable information.",
  },
  {
    question: "Can I create my own Google Knowledge Panel?",
    answer:
      "You cannot directly create or publish a Knowledge Panel through Google. You can develop your digital presence and provide Google with reliable information about your identity or organization.",
  },
  {
    question:
      "What is the difference between a Knowledge Panel and a Google Business Profile?",
    answer:
      "A Knowledge Panel represents an entity recognized by Google's Knowledge Graph. A Google Business Profile helps businesses manage their local business information, location and customer interactions on Google.",
  },
  {
    question: "Can I claim or verify my Google Knowledge Panel?",
    answer:
      "If Google has already generated an eligible Knowledge Panel, an authorized representative may be able to claim it through Google's verification process.",
  },
  {
    question: "Does having a Wikipedia page guarantee a Knowledge Panel?",
    answer:
      "No. A Wikipedia page does not guarantee a Knowledge Panel. Google considers information from multiple sources and independently determines whether to display one.",
  },
  {
    question: "Can a company have its own Google Knowledge Panel?",
    answer:
      "Yes. Google can generate Knowledge Panels for companies, brands, organizations and other entities when sufficient reliable information is available.",
  },
  {
    question: "Does a Google Knowledge Panel help with personal branding?",
    answer:
      "It can improve your visibility in Google Search, provide a centralized overview of your professional identity and help people discover credible information about you.",
  },
  {
    question: "Can a Google Knowledge Panel disappear?",
    answer:
      "Yes. Google may update, modify or remove a panel if its systems no longer find sufficient supporting information or if the underlying information changes. The Advanced package includes monitoring and a lifetime guarantee.",
  },
  {
    question: "Can I update information in my Google Knowledge Panel?",
    answer:
      "Verified representatives can suggest changes to eligible Knowledge Panels through Google's official feedback and editing processes. Google reviews suggestions before applying them.",
  },
  {
    question: "Does SEO help create a Google Knowledge Panel?",
    answer:
      "SEO can support entity recognition by improving the consistency, accessibility and organization of information about a person or company. Traditional SEO rankings alone do not guarantee a Knowledge Panel.",
  },
  {
    question: "What is the Google Knowledge Graph?",
    answer:
      "Google's Knowledge Graph is a system that helps Google understand real-world entities and the relationships between them. Knowledge Panels are one way Google presents information from this system.",
  },
  {
    question: "Can a Knowledge Panel improve AI search visibility?",
    answer:
      "A well-established digital presence can support visibility across AI-powered search experiences. Reliable information, consistent entity references and authoritative media coverage can help AI systems understand an entity.",
  },
  {
    question: "Can a Google Knowledge Panel expert help me get one?",
    answer:
      "A specialist can help develop your digital authority, organize entity information, build credible online references, improve structured data and strengthen your online presence. However, no specialist can guarantee Google's decision or control its Knowledge Graph.",
  },
];

const serviceStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${serviceUrl}#webpage`,
      url: serviceUrl,
      name: "Google Knowledge Panel Service | Panel PR",
      isPartOf: { "@id": "https://panelpr.com/#website" },
      about: { "@id": "https://panelpr.com/#kp-service" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://panelpr.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Google Knowledge Panel Service",
          item: serviceUrl,
        },
      ],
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
      url: serviceUrl,
      offers: [
        {
          "@type": "Offer",
          name: "Basic Google Knowledge Panel",
          price: "499",
          priceCurrency: "USD",
        },
        {
          "@type": "Offer",
          name: "Advanced Google Knowledge Panel",
          price: "799",
          priceCurrency: "USD",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: serviceFaqItems.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

function ServiceFaqSection() {
  return (
    <section className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="Frequently Asked Questions"
          title="Google Knowledge Panel FAQ"
          description="Straight answers to common questions about creating, claiming and maintaining a Knowledge Panel."
        />
        <div className="max-w-[800px]">
          {serviceFaqItems.map(({ question, answer }) => (
            <details
              key={question}
              className="group mb-2.5 overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-display text-[17px] font-semibold transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-2xl font-bold text-brand"
                >
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </summary>
              <p className="max-w-[46em] px-6 pb-[22px] leading-relaxed text-ink-secondary">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export const metadata = {
  title: "Google Knowledge Panel Service: Create, Claim, Recover | Panel PR",
  description:
    "Panel PR creates, claims, optimizes and recovers Google Knowledge Panels. 500+ panels delivered by Shovon Ahmed. Basic $499; Advanced $799 with lifetime guarantee.",
  alternates: {
    canonical: "/google-knowledge-panel-service/",
  },
  openGraph: {
    type: "website",
    title: "Google Knowledge Panel Service | Panel PR",
    description:
      "Create, claim, optimize and recover your Google Knowledge Panel. 500+ delivered. Basic $499; Advanced $799.",
    url: serviceUrl,
    siteName: "Panel PR",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Google Knowledge Panel Service | Panel PR",
    description:
      "Create, claim, optimize and recover your Google Knowledge Panel. 500+ delivered. Basic $499; Advanced $799.",
    images: ["/opengraph-image"],
  },
};

export default function GoogleKnowledgePanelServicePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-[1200px] px-6 pt-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <span aria-hidden="true" className="px-2">
              /
            </span>
            <span aria-current="page">Google Knowledge Panel Service</span>
          </nav>
        </div>

        <section className="py-16 max-md:py-12">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-[780px]">
              <p className="mb-3 inline-flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.08em] text-brand uppercase">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 rounded-full bg-brand"
                />
                Understanding Knowledge Panels
              </p>
              <h1 className="mb-5 text-balance break-words font-display text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.08] font-extrabold tracking-[-0.035em]">
                Google Knowledge Panel Service
              </h1>
              <p className="mb-8 max-w-[42em] text-lg leading-relaxed text-ink-secondary">
                Panel PR creates, claims, optimizes and recovers Google
                Knowledge Panels by building the entity signals Google relies
                on — so your panel is accurate, verified and stable.
              </p>
              <div className="flex flex-wrap gap-3">
                <LinkButton
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat on WhatsApp
                </LinkButton>
                <LinkButton href="#cases" variant="secondary">
                  See Our Work
                </LinkButton>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface-alt py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Understanding Knowledge Panels"
              title="What is a Google Knowledge Panel?"
              description="A Google Knowledge Panel is an information box that appears in Google Search when people search for a recognized person, company, organization or other entity."
            />
            <div className="grid grid-cols-2 gap-6 max-[700px]:grid-cols-1">
              <p className="rounded-2xl border border-line bg-surface p-7 leading-relaxed text-ink-secondary">
                Google builds Knowledge Panels from its Knowledge Graph — a
                system that maps real-world entities and how they relate. The
                clearer and more consistent the signals about you, the easier
                it is for Google to recognize you as one distinct entity.
              </p>
              <p className="rounded-2xl border border-line bg-surface p-7 leading-relaxed text-ink-secondary">
                A Knowledge Panel can be a powerful signal of credibility and
                authority. It brings key information together for potential
                clients, partners, journalists and people discovering your
                work.
              </p>
            </div>
          </div>
        </section>

        <section className="py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="What We Cover"
              title="What a Knowledge Panel service covers"
              description="Four jobs, one goal: a panel that shows the right facts and stays put."
            />
            <div className="grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[540px]:grid-cols-1">
              {serviceJobs.map(({ title, description }, index) => (
                <article
                  key={title}
                  className="rounded-2xl border border-line bg-surface p-6"
                >
                  <span className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-brand/10 font-display text-lg font-bold text-brand">
                    {index + 1}
                  </span>
                  <h3 className="mb-2 font-display text-xl font-bold">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {description}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-8 max-w-[760px] text-sm leading-relaxed text-muted">
              Google alone decides who gets a Knowledge Panel. We improve the
              signals it uses, and we never promise an outcome Google controls.
            </p>
          </div>
        </section>

        <section className="bg-surface-alt py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="How It Works"
              title="How we build your entity signals"
              description="The sequence Google's systems reward: clear facts, repeated across trusted places."
            />
            <ol className="grid grid-cols-4 max-[768px]:grid-cols-2 max-[768px]:gap-x-4 max-[768px]:gap-y-6">
              {processSteps.map(([title, description], index) => (
                <li
                  key={title}
                  className={`relative border-t-[3px] px-6 pt-8 first:border-brand first:pl-0 max-[768px]:px-0 ${
                    index === 0 ? "border-brand" : "border-line"
                  }`}
                >
                  <span className="mb-3 block font-display text-[40px] leading-[1.1] font-extrabold tracking-[-0.03em] tabular-nums text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mb-2 font-display text-xl font-bold">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-24 max-md:py-16">
          <div className="mx-auto grid max-w-[1200px] grid-cols-2 items-center gap-12 px-6 max-[800px]:grid-cols-1">
            <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_32px_64px_-32px_rgb(0_0_0_/_0.18)]">
              <div className="flex items-center gap-2 border-b border-line bg-surface-alt px-4 py-3">
                <span className="max-w-[300px] truncate rounded-full border border-line bg-surface px-3.5 py-1 text-xs text-muted">
                  google.com/search?q=your+name
                </span>
              </div>
              <div className="relative min-h-[280px] bg-gradient-to-br from-brand/10 to-brand-light/10">
                <Image
                  src="/images/evan-rama.jpeg"
                  alt="Sample Google Knowledge Panel built by Panel PR"
                  fill
                  sizes="(max-width: 800px) 100vw, 50vw"
                  className="object-cover object-top"
                />
              </div>
            </figure>
            <div>
              <SectionHeading
                label="Visual Example"
                title="What your finished panel looks like"
                description="A sample Google Knowledge Panel in Search: photo, short bio, key facts and verified profile links."
                className="mb-0"
                descriptionClassName="mb-0"
              />
            </div>
          </div>
        </section>

        <CaseStudiesSection />
        <PricingSection />
        <ServiceFaqSection />
        <div className="pb-24 max-md:pb-16">
          <FinalCtaSection />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

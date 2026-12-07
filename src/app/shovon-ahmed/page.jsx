import Image from "next/image";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SectionHeading from "@/components/SectionHeading";
import LinkButton from "@/components/LinkButton";

const pageUrl = "https://panelpr.com/shovon-ahmed/";
const whatsappUrl = "https://wa.me/message/EM4EVKXATSS3M1";
const googlePanelUrl = "https://share.google/4wfLc3zTgZKouMYTq";

const companies = [
  {
    name: "Panel PR",
    category: "Agency",
    description: "Google Knowledge Panel and Digital PR agency.",
    url: "https://panelpr.com/",
  },
  {
    name: "WikiGenius",
    category: "Encyclopedia",
    description: "A MediaWiki-based online encyclopedia.",
    url: "https://wikigenius.org/",
  },
  {
    name: "FoundersWiki",
    category: "Wiki",
    description: "A wiki dedicated to founders and their companies.",
    url: "https://founderswiki.org/",
  },
];

const panelExamples = [
  {
    name: "Evan Rama",
    role: "Entrepreneur",
    image: "evan-rama.jpeg",
    url: "https://share.google/3ejdc4Lk9wisq4CdJ",
  },
  {
    name: "Paula Eleta Barišić",
    role: "Model",
    image: "paula-eleta-barisic.jpeg",
    url: "https://share.google/fDp5jJgs9RcqFsqBI",
  },
  {
    name: "Annette Clayton",
    role: "Chairperson, Schneider Electric USA",
    image: "annette-clayton.jpeg",
    url: "https://share.google/63yR2wQev5zuxDfQK",
  },
  {
    name: "Hatem Mabrouk",
    role: "Professor",
    image: "hatem-mabrouk.jpeg",
    url: "https://share.google/oQCDUg24Xid6EJBbd",
  },
  {
    name: "Ernest Sturm",
    role: "Founder of Runway Influence",
    image: "ernest-sturm.jpeg",
    url: "https://share.google/6GykIfk77iDOdiQAI",
  },
  {
    name: "James Dooley",
    role: "PromoSEO and FatRank",
    image: "james-dooley.jpeg",
    url: "https://www.google.com/search?q=James+Dooley+Google+Knowledge+Panel",
  },
];

const mediaFeatures = [
  {
    publication: "Canvas Rebel",
    title: "Meet Shovon Ahmed",
    url: "https://canvasrebel.com/meet-shovon-ahmed/",
    category: "Magazine",
  },
  {
    publication: "Bold Journey",
    title: "Meet Shovon Ahmed",
    url: "https://boldjourney.com/meet-shovon-ahmed/",
    category: "Magazine",
  },
  {
    publication: "Vanguard",
    title: "PR guru transforming entrepreneurs into online stars",
    url: "https://www.vanguardngr.com/2023/11/shovon-ahmed-pr-guru-transforming-entrepreneurs-into-online-stars/",
    category: "News, Nigeria",
  },
  {
    publication: "London Daily News",
    title: "World’s #1 Knowledge Panel creator empowers 500 entrepreneurs",
    url: "https://www.londondaily.news/worlds-1-knowledge-panel-creator-shovon-ahmed-empowers-500-entrepreneurs/",
    category: "News, UK",
  },
  {
    publication: "ThisDay",
    title: "How public relations helps brands",
    url: "https://www.thisdaylive.com/2024/01/01/md-mehedi-hasan-shares-how-public-relations-helps-brands/",
    category: "News, Nigeria",
  },
  {
    publication: "The Guardian Nigeria",
    title: "The wizard making people famous online",
    url: "https://guardian.ng/news/md-mehedi-hasan-the-wizard-making-people-famous-online/",
    category: "News, Nigeria",
  },
  {
    publication: "Tribune Online",
    title: "Boosting people’s fame on Google and beyond",
    url: "https://tribuneonlineng.com/md-mehedi-hasan-boosting-peoples-fame-on-google-and-beyond/",
    category: "News, Nigeria",
  },
];

const publicationNames = [
  ["Canvas Rebel", "Magazine", mediaFeatures[0].url],
  ["Bold Journey", "Magazine", mediaFeatures[1].url],
  ["Vanguard", "News, Nigeria", mediaFeatures[2].url],
  ["London Daily News", "News, UK", mediaFeatures[3].url],
  ["ThisDay", "News, Nigeria", mediaFeatures[4].url],
  ["The Guardian Nigeria", "News, Nigeria", mediaFeatures[5].url],
  ["Tribune Online", "News, Nigeria", mediaFeatures[6].url],
  ["Wikitia", "Wiki", "https://wikitia.com/wiki/Shovon_Ahmed"],
  ["Bhikitia", "Wiki", "https://en.bhikitia.org/wiki/Shovon_Ahmed"],
  ["EverybodyWiki", "Wiki", "https://en.everybodywiki.com/Shovon_Ahmed"],
  ["Forbes", "Business magazine"],
  ["Entrepreneur", "Business magazine"],
  ["USA Today", "National news"],
  ["Yahoo Finance", "Finance news"],
  ["Business Insider", "Business news"],
  ["Bloomberg", "Finance news"],
  ["TechCrunch", "Technology news"],
  ["Benzinga", "Finance news"],
  ["Digital Journal", "Digital news"],
  ["Authority Magazine", "Interview series"],
];

const books = [
  {
    title: "How to Rank a Google Knowledge Panel",
    image: "shovon-book-1.jpg",
    url: "https://www.amazon.com/How-Rank-Google-Knowledge-Panel-ebook/dp/B0HD9ML2HJ/",
  },
  {
    title: "Google Knowledge Panel for Personal Branding",
    image: "shovon-book-2.jpg",
    url: "https://www.amazon.com/Google-Knowledge-Panel-Personal-Branding-ebook/dp/B0HD9MN29N/",
  },
  {
    title: "How I Help Founders Get a Google Knowledge Panel",
    image: "shovon-book-3.jpg",
    url: "https://www.amazon.com/Help-Founders-Google-Knowledge-Panel-ebook/dp/B0HDFLJDVN/",
  },
];

const faqItems = [
  {
    question: "Who is Shovon Ahmed?",
    answer:
      "Shovon Ahmed is the founder of Panel PR, WikiGenius.org and FoundersWiki.org, and a Google Knowledge Panel creator with more than 525 panels delivered for founders, executives, creators and brands.",
  },
  {
    question: "What does Shovon Ahmed do?",
    answer:
      "He creates, claims, optimizes and recovers Google Knowledge Panels, and secures Digital PR placements by building the entity signals Google relies on.",
  },
  {
    question: "How many Google Knowledge Panels has Shovon Ahmed created?",
    answer:
      "More than 525 Google Knowledge Panels for clients across the UK, US, Middle East and South Asia.",
  },
  {
    question: "Does Shovon Ahmed have a Google Knowledge Panel?",
    answer:
      "Yes. Shovon Ahmed has his own Google Knowledge Panel, which appears when you search his name on Google.",
  },
  {
    question: "Which companies did Shovon Ahmed found?",
    answer:
      "He founded Panel PR, WikiGenius and FoundersWiki.",
  },
  {
    question: "Where has Shovon Ahmed been featured?",
    answer:
      "He has been featured in Canvas Rebel, Bold Journey, Vanguard, ThisDay, The Guardian Nigeria, Tribune Online and London Daily News, and listed on Wikitia, Bhikitia and EverybodyWiki.",
  },
  {
    question: "What services does Shovon Ahmed offer?",
    answer:
      "His two core services are Google Knowledge Panel creation, claiming, optimization and recovery, and Digital PR media placements.",
  },
  {
    question: "How much does a Google Knowledge Panel cost?",
    answer:
      "Panel PR packages start at $499 for Basic panel creation and verification. The $799 Advanced package adds wiki pages, Wikidata, schema markup, Google Books and a lifetime guarantee.",
  },
  {
    question: "Can anyone get a Google Knowledge Panel?",
    answer:
      "Not automatically. Google independently decides who gets one. A specialist can strengthen the signals Google uses, but no one can guarantee Google's decision.",
  },
  {
    question: "Has Shovon Ahmed written books?",
    answer:
      "Yes. His books cover Google Knowledge Panels, personal branding and helping founders earn a panel.",
  },
  {
    question: "How can I hire Shovon Ahmed?",
    answer:
      "Message him on WhatsApp or email shovon@panelpr.com to discuss your project.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${pageUrl}#page`,
      url: pageUrl,
      name: "Shovon Ahmed | Google Knowledge Panel Creator and Founder of Panel PR",
      mainEntity: { "@id": "https://panelpr.com/#shovon" },
      isPartOf: { "@id": "https://panelpr.com/#website" },
    },
    {
      "@type": "Person",
      "@id": "https://panelpr.com/#shovon",
      name: "Shovon Ahmed",
      url: pageUrl,
      image: `https://panelpr.com/images/shovon-ahmed(entrepreneur).webp`,
      email: "shovon@panelpr.com",
      jobTitle: "Founder of Panel PR; Google Knowledge Panel Creator",
      description:
        "Founder of Panel PR, WikiGenius and FoundersWiki, and a Google Knowledge Panel creator with more than 525 panels delivered.",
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
      sameAs: [
        "https://www.instagram.com/ndizzy4glo/",
        "https://www.linkedin.com/in/shovonahmed420/",
        "https://x.com/ishovonahmed",
        "https://www.facebook.com/Shovonahmed420/",
        googlePanelUrl,
        "https://wikitia.com/wiki/Shovon_Ahmed",
        "https://en.bhikitia.org/wiki/Shovon_Ahmed",
        "https://en.everybodywiki.com/Shovon_Ahmed",
      ],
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
          name: "Shovon Ahmed",
          item: pageUrl,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqItems.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

function ProfileFaq() {
  return (
    <section className="bg-surface-alt py-24 max-md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHeading
          label="FAQ"
          title="Shovon Ahmed: quick answers"
          description="Answers about Shovon’s work, experience and services."
        />
        <div className="max-w-[800px]">
          {faqItems.map(({ question, answer }) => (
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
  title: "Shovon Ahmed | Google Knowledge Panel Creator, Panel PR Founder",
  description:
    "Meet Shovon Ahmed, founder of Panel PR and Google Knowledge Panel creator. 525+ panels, press features and books.",
  authors: [{ name: "Shovon Ahmed" }],
  alternates: {
    canonical: "/shovon-ahmed/",
  },
  openGraph: {
    type: "profile",
    title:
      "Shovon Ahmed | World’s Most Prolific Google Knowledge Panel Creator",
    description:
      "Founder of Panel PR, WikiGenius and FoundersWiki. 525+ Google Knowledge Panels created.",
    url: pageUrl,
    siteName: "Panel PR",
    images: [
      {
        url: "/images/shovon-ahmed.webp",
        alt: "Shovon Ahmed, founder of Panel PR",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shovon Ahmed | Google Knowledge Panel Creator",
    images: ["/images/shovon-ahmed.webp"],
  },
};

export default function ShovonAhmedPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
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
            <span aria-current="page">Shovon Ahmed</span>
          </nav>
        </div>

        <section className="py-16 max-md:py-12">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[1.1fr_0.9fr] items-center gap-12 px-6 max-[800px]:grid-cols-1">
            <div>
              <p className="mb-3 inline-flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.08em] text-brand uppercase">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 rounded-full bg-brand"
                />
                World’s most prolific Google Knowledge Panel creator
              </p>
              <h1 className="mb-5 text-balance break-words font-display text-[clamp(2.75rem,6vw,5rem)] leading-[1.06] font-extrabold tracking-[-0.04em]">
                Meet{" "}
                <a
                  href={googlePanelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand transition-colors hover:text-brand-dark"
                  title="View Shovon Ahmed on Google"
                >
                  Shovon Ahmed
                </a>
              </h1>
              <p className="mb-8 max-w-[40em] text-lg leading-relaxed text-ink-secondary">
                Founder of Panel PR.{" "}
                <strong className="font-semibold text-ink">
                  525+ Google Knowledge Panels created
                </strong>{" "}
                for founders, executives, creators and brands, backed by
                Digital PR that proves who they are.
              </p>
              <div className="mb-8 flex flex-wrap gap-3">
                <LinkButton
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hire me
                </LinkButton>
                <LinkButton href="#books" variant="secondary">
                  View my books
                </LinkButton>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                {companies.map(({ name, url }) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium transition-colors hover:text-brand"
                  >
                    {name} ↗
                  </a>
                ))}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[420px]">
              <a
                href={googlePanelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-[32px] border border-line bg-surface shadow-[0_32px_64px_-24px_rgb(109_40_217_/_0.2)]"
              >
                <div className="relative aspect-[4/5] bg-gradient-to-br from-brand/15 to-brand-light/15">
                  <Image
                    src="/images/shovon-ahmed.webp"
                    alt="Shovon Ahmed, founder of Panel PR"
                    fill
                    priority
                    sizes="(max-width: 800px) 100vw, 420px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <span className="flex items-center justify-between gap-4 px-6 py-5">
                  <span>
                    <span className="block font-display text-xl font-bold">
                      Shovon Ahmed
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      Founder of Panel PR
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-mint-bg px-3 py-1.5 text-xs font-semibold text-mint">
                    ✓ View Google panel
                  </span>
                </span>
              </a>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-surface-alt py-8">
          <div className="mx-auto grid max-w-[1000px] grid-cols-3 gap-6 px-6 text-center max-[540px]:grid-cols-1">
            {[
              ["525+", "Google Knowledge Panels"],
              ["3", "Companies founded"],
              ["20", "Publications featured"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-4xl font-extrabold tracking-tight text-brand">
                  {value}
                </p>
                <p className="mt-1 text-sm text-muted">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="py-24 max-md:py-16">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[1.2fr_0.8fr] gap-12 px-6 max-[850px]:grid-cols-1">
            <div>
              <SectionHeading label="About" title="Who is Shovon Ahmed?" />
              <div className="space-y-4 text-[15px] leading-[1.8] text-ink-secondary">
                <p>
                  Shovon Ahmed is the founder of Panel PR and a Google
                  Knowledge Panel creator, with more than 525 panels delivered
                  for founders, executives, creators and brands across the UK,
                  US, Middle East and South Asia.
                </p>
                <p>
                  His specialty is entity SEO: building the media coverage,
                  wiki references, Wikidata entries and schema markup that
                  Google’s Knowledge Graph relies on to recognize a person or
                  company as a distinct entity. His work also covers Digital PR
                  placements and online reputation management.
                </p>
                <p>
                  Beyond client work, Shovon founded WikiGenius.org, a
                  MediaWiki-based online encyclopedia, and FoundersWiki.org.
                  He has been featured in publications including Canvas Rebel,
                  Bold Journey, Vanguard and The Guardian Nigeria, and is also
                  an author.
                </p>
              </div>
            </div>
            <aside className="rounded-3xl border border-line bg-surface-alt p-7">
              <h2 className="mb-5 font-display text-2xl font-bold">
                Quick facts
              </h2>
              <dl className="divide-y divide-line">
                {[
                  ["Name", "Shovon Ahmed"],
                  ["Known for", "Creating Google Knowledge Panels"],
                  ["Panels created", "525+"],
                  ["Role", "Founder, Panel PR Ltd."],
                  ["Also founded", "WikiGenius, FoundersWiki"],
                  ["Services", "Google Knowledge Panel, Digital PR"],
                  ["Based in", "Doha, Qatar"],
                ].map(([term, value]) => (
                  <div
                    key={term}
                    className="flex justify-between gap-4 py-3 text-sm"
                  >
                    <dt className="text-muted">{term}</dt>
                    <dd className="text-right font-medium">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted">Email</dt>
                  <dd>
                    <a
                      href="mailto:shovon@panelpr.com"
                      className="font-medium text-brand hover:underline"
                    >
                      shovon@panelpr.com
                    </a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section className="bg-surface-alt py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Companies"
              title="Founder of three companies"
              description="Platforms and agencies created to put credible information about people and companies online."
            />
            <div className="grid grid-cols-3 gap-5 max-[760px]:grid-cols-1">
              {companies.map(({ name, category, description, url }, index) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-3xl border border-line bg-surface p-7 transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl"
                >
                  <span className="mb-6 flex items-center justify-between">
                    <span className="font-display text-3xl font-extrabold tracking-tight text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                      {category}
                    </span>
                  </span>
                  <h3 className="mb-2 font-display text-2xl font-bold">
                    {name}
                  </h3>
                  <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
                    {description}
                  </p>
                  <span className="text-sm font-semibold text-brand">
                    {new URL(url).hostname} ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Services"
              title="Google Knowledge Panel and Digital PR"
              description="Two services, one goal: make Google and your audience trust who you are."
            />
            <div className="grid grid-cols-2 gap-6 max-[760px]:grid-cols-1">
              <article className="rounded-3xl border border-line bg-surface p-8">
                <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">
                  Core service
                </p>
                <h3 className="mb-3 font-display text-2xl font-bold">
                  Google Knowledge Panel
                </h3>
                <p className="mb-5 leading-relaxed text-ink-secondary">
                  Create, claim, optimize and recover your panel by building
                  the entity signals Google relies on.
                </p>
                <ul className="mb-7 space-y-2 text-sm text-ink-secondary">
                  <li>✓ Entity audit and eligibility check</li>
                  <li>✓ Wiki pages, Wikidata and schema markup</li>
                  <li>✓ Claim, verify and edit your panel</li>
                </ul>
                <LinkButton
                  href="/google-knowledge-panel-service/"
                  variant="secondary"
                >
                  See the service
                </LinkButton>
              </article>
              <article className="rounded-3xl border border-line bg-surface p-8">
                <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">
                  Authority builder
                </p>
                <h3 className="mb-3 font-display text-2xl font-bold">
                  Digital PR
                </h3>
                <p className="mb-5 leading-relaxed text-ink-secondary">
                  Third-party coverage that demonstrates notability and helps
                  your name rank in search.
                </p>
                <ul className="mb-7 space-y-2 text-sm text-ink-secondary">
                  <li>✓ Features in online publications</li>
                  <li>✓ Press releases and media placements</li>
                  <li>✓ Founder and brand storytelling</li>
                </ul>
                <LinkButton
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hire me
                </LinkButton>
              </article>
            </div>
          </div>
        </section>

        <section className="bg-surface-alt py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Knowledge Panel work"
              title="525+ panels. Six you can open live."
              description="Search any name on Google, or open the live panel."
            />
            <div className="grid grid-cols-3 gap-6 max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
              {panelExamples.map(({ name, role, image, url }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand/15 to-brand-light/15">
                    <Image
                      src={`/images/${image}`}
                      alt={`${name} - ${role}`}
                      fill
                      sizes="(max-width: 540px) 100vw, (max-width: 860px) 50vw, 33vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="px-6 py-5">
                    <h3 className="font-display text-lg font-bold">{name}</h3>
                    <p className="mt-1 text-sm text-muted">{role}</p>
                    <span className="mt-3 inline-block text-sm font-semibold text-brand">
                      View live panel ↗
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Media placements"
              title="Stories placed in the press"
              description="Features and interviews published about Shovon and the work behind the panels."
            />
            <div className="grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">
              {mediaFeatures.map(
                ({ publication, title, url, category }, index) => (
                  <a
                    key={publication}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-5 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-brand/40"
                  >
                    <span className="font-display text-2xl font-extrabold text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                        {category}
                      </span>
                      <span className="mt-1 block font-display text-lg font-bold">
                        {publication}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink-secondary">
                        {title}
                      </span>
                      <span className="mt-3 inline-block text-sm font-semibold text-brand">
                        Read feature ↗
                      </span>
                    </span>
                  </a>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="bg-surface-alt py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="As featured in"
              title="20 places that have featured Shovon Ahmed"
            />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {publicationNames.map(([name, category, url], index) => {
                const content = (
                  <>
                    <span className="font-display text-lg font-bold">
                      {String(index + 1).padStart(2, "0")} {name}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {category}
                    </span>
                  </>
                );
                return (
                  <li key={name}>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand/40"
                      >
                        {content}
                        <span className="mt-2 block text-xs font-semibold text-brand">
                          Visit ↗
                        </span>
                      </a>
                    ) : (
                      <div className="h-full rounded-2xl border border-line bg-surface p-5">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="books" className="py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <SectionHeading
              label="Books"
              title="Books by Shovon Ahmed"
              description="Read more about building authority online."
            />
            <div className="grid grid-cols-3 gap-6 max-[760px]:grid-cols-2 max-[540px]:grid-cols-1">
              {books.map(({ title, image, url }) => (
                <a
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-surface-alt">
                    <Image
                      src={`/images/${image}`}
                      alt={`Cover of ${title}`}
                      fill
                      sizes="(max-width: 540px) 100vw, (max-width: 760px) 50vw, 33vw"
                      className="object-contain p-6 transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-bold">{title}</h3>
                    <span className="mt-3 inline-block text-sm font-semibold text-brand">
                      View book ↗
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <ProfileFaq />

        <section className="py-24 max-md:py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-dark via-brand to-brand-light px-8 py-16 text-center text-white before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_30%_50%,rgb(255_255_255_/_0.1)_0%,transparent_60%)] before:content-['']">
              <h2 className="relative mx-auto mb-4 max-w-[14em] text-balance font-display text-[clamp(2rem,5vw,3.5rem)] leading-[1.15] font-extrabold">
                Let’s get you a Google Knowledge Panel.
              </h2>
              <p className="relative mb-8 text-lg text-white/85">
                Message me on WhatsApp and I will tell you where you stand and
                what it takes.
              </p>
              <div className="relative flex flex-wrap justify-center gap-3">
                <LinkButton
                  href={whatsappUrl}
                  variant="gold"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hire me on WhatsApp
                </LinkButton>
                <LinkButton
                  href="mailto:shovon@panelpr.com"
                  variant="secondary"
                  className="border-white/30 text-white hover:border-white hover:bg-white/10 hover:text-white"
                >
                  Email Shovon
                </LinkButton>
              </div>
              <nav
                aria-label="Shovon Ahmed social links"
                className="relative mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/85"
              >
                <a
                  href="https://www.instagram.com/ndizzy4glo/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Instagram
                </a>
                <a
                  href="https://www.linkedin.com/in/shovonahmed420/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  LinkedIn
                </a>
                <a
                  href="https://x.com/ishovonahmed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  X
                </a>
                <a
                  href="https://www.facebook.com/Shovonahmed420/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Facebook
                </a>
              </nav>
            </div>
          </div>
        </section>

        <section className="bg-surface-alt py-16">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-6">
            <div>
              <p className="mb-2 text-sm font-semibold tracking-wide text-brand uppercase">
                Affiliate program
              </p>
              <h2 className="font-display text-2xl font-bold">
                Earn up to 40% for one introduction.
              </h2>
              <p className="mt-2 max-w-[38em] text-sm leading-relaxed text-ink-secondary">
                Refer a project and earn a commission on successful work. A
                $10,000 project can pay up to $4,000.
              </p>
            </div>
            <LinkButton
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join the affiliate program ↗
            </LinkButton>
          </div>
        </section>

        <section className="py-7">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 text-sm text-muted">
            <p>Secure payment by card, Wise or cryptocurrency.</p>
            <p>© 2026 Panel PR Ltd. Updated November 2026.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

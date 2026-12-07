import { LUCIDE_ICON_NAMES } from "@/lib/lucide-icon-names";

const bookingUrl =
  "https://calendly.com/ishovonahmed/wikipedia-and-google-knowledge-panel?back=1";

export const DEFAULT_HOME_CONTENT = Object.freeze({
  hero: {
    heading: "Your Name Deserves a",
    highlight: "Knowledge Panel.",
    description:
      "Panel PR builds your Google Knowledge Panel and amplifies your authority with Digital PR placements in top-tier publications — so when people search your name, they see credibility.",
    primaryCtaLabel: "Book a Free Strategy Call",
    primaryCtaHref: bookingUrl,
    secondaryCtaLabel: "See Full Service Details",
    secondaryCtaHref: "/google-knowledge-panel-service/",
    proof: [
      { id: "delivered", value: "500+", label: "Knowledge Panels Delivered" },
      { id: "clients", value: "Global", label: "Clients Worldwide" },
      { id: "founded", value: "2024", label: "Founded" },
    ],
    panel: {
      name: "Your Name",
      role: "Founder & CEO",
      verificationLabel: "Verified Knowledge Panel",
      profilesLabel: "Profiles",
      facts: [
        { id: "born", label: "Born", value: "Your city, country" },
        { id: "founder", label: "Founder of", value: "Your company" },
        { id: "featured", label: "Featured in", value: "Top publications" },
        { id: "profiles", label: "Profiles", value: "Wikipedia, LinkedIn, X" },
      ],
      socialProfiles: [
        { id: "linkedin", label: "LinkedIn", mark: "in", url: "https://www.linkedin.com/" },
        { id: "x", label: "X", mark: "X", url: "https://x.com/" },
        { id: "instagram", label: "Instagram", mark: "ig", url: "https://www.instagram.com/" },
      ],
    },
  },
  publicationBar: {
    description: "We place stories in publications such as",
    items: [
      { id: "forbes", name: "Forbes" },
      { id: "entrepreneur", name: "Entrepreneur" },
      { id: "yahoo-finance", name: "Yahoo Finance" },
      { id: "business-insider", name: "Business Insider" },
      { id: "benzinga", name: "Benzinga" },
      { id: "bloomberg", name: "Bloomberg" },
      { id: "techcrunch", name: "TechCrunch" },
    ],
  },
  services: {
    label: "What We Do",
    title: "Two services. One credible presence.",
    description:
      "Google trusts what the web agrees on. Panel PR builds the entity signals and media authority that make you the definitive result when someone searches your name.",
    items: [
      {
        id: "knowledge-panel",
        tag: "Core Service",
        title: "Google Knowledge Panel",
        description:
          "The info box that appears when someone searches your name or brand on Google — your verified, authoritative digital identity.",
        bullets: [
          "Entity research and eligibility assessment",
          "Wikipedia, Wikidata and structured data",
          "Schema markup and Knowledge Graph signals",
          "Claim, verify and edit the panel",
          "Monitoring and lifetime guarantee",
        ],
        icon: "PanelsTopLeft",
        featured: true,
      },
      {
        id: "digital-pr",
        tag: "Authority Builder",
        title: "Digital PR",
        description:
          "Third-party coverage in top-tier publications that proves you are notable, ranks for your name, and strengthens every entity signal.",
        bullets: [
          "Editorial features in major magazines",
          "Press releases and media placements",
          "Founder and brand storytelling",
          "Reputation building in search results",
        ],
        icon: "Newspaper",
        featured: false,
      },
    ],
  },
  knowledgeShowcase: {
    label: "Knowledge Panel Showcase",
    title: "This is what your Google Knowledge Panel looks like.",
    description:
      "When someone Googles your name, a Knowledge Panel appears on the right side of search results — showing your photo, bio, key facts, social profiles and more. It's the ultimate proof of digital credibility.",
    imageUrl: "/images/evan-rama.jpeg",
    imageAlt: "Example Google Knowledge Panel built by Panel PR — Evan Rama",
    points: [
      {
        id: "photo-bio",
        title: "Your photo and bio",
        description:
          "Google displays your verified profile image and a summary of who you are.",
      },
      {
        id: "key-facts",
        title: "Key facts and details",
        description:
          "Born, education, company, role — all the essential information at a glance.",
      },
      {
        id: "profiles",
        title: "Social profiles and links",
        description:
          "Direct links to your verified profiles on LinkedIn, X, Instagram and more.",
      },
      {
        id: "verified",
        title: "Verified and claimed",
        description:
          "Once verified, you can suggest edits and keep your panel accurate over time.",
      },
    ],
  },
  pricing: {
    label: "Google Knowledge Panel Pricing",
    title: "Transparent pricing. Premium results.",
    description:
      'Two clear packages for individuals. Choose the panel, or build the full authority behind it. No hidden fees. No "contact us for pricing."',
    packages: [
      {
        id: "basic",
        name: "Basic",
        description:
          "Google Knowledge Panel creation and verification — the essential package.",
        amount: "$499",
        billingLabel: "one-time",
        buttonLabel: "Choose Basic →",
        buttonHref: bookingUrl,
        features: [
          { id: "panel", label: "Professional Google Knowledge Panel", included: true },
          { id: "verification", label: "Knowledge Panel verification", included: true },
          { id: "wikigenius", label: "WikiGenius.org page", included: false },
          { id: "bhikitia", label: "en.Bhikitia.org page", included: false },
          { id: "founderswiki", label: "FoundersWiki.org wiki page", included: false },
          { id: "everybodywiki", label: "EverybodyWiki wiki page", included: false },
          { id: "schema", label: "Schema markup", included: false },
          { id: "wikidata", label: "Wikidata entry", included: false },
          { id: "books", label: "Google Books listing", included: false },
          { id: "presence", label: "Online presence build", included: false },
          { id: "guarantee", label: "Monitoring & lifetime guarantee", included: false },
        ],
      },
      {
        id: "advanced",
        name: "Advanced",
        description:
          "Everything in Basic, plus a complete entity authority build with lifetime guarantee.",
        amount: "$799",
        billingLabel: "one-time",
        buttonLabel: "Get Your Knowledge Panel →",
        buttonHref: bookingUrl,
        features: [
          { id: "panel", label: "Professional Google Knowledge Panel", included: true },
          { id: "verification", label: "Knowledge Panel verification", included: true },
          { id: "wikigenius", label: "WikiGenius.org page", included: true },
          { id: "bhikitia", label: "en.Bhikitia.org page", included: true },
          { id: "founderswiki", label: "FoundersWiki.org wiki page", included: true },
          { id: "everybodywiki", label: "EverybodyWiki wiki page", included: true },
          { id: "schema", label: "Schema markup", included: true },
          { id: "wikidata", label: "Wikidata entry", included: true },
          { id: "books", label: "Google Books listing", included: true },
          { id: "presence", label: "Online presence build", included: true },
          { id: "guarantee", label: "Monitoring & lifetime guarantee", included: true },
        ],
      },
    ],
    recommendedPackage: "advanced",
    footnote:
      "Both packages are one-time payments. Google alone decides who gets a Knowledge Panel — we build the signals it relies on. The Advanced lifetime guarantee covers monitoring and rebuilding if anything changes.",
    guaranteeLabel: "Lifetime Guarantee Included",
  },
  digitalPr: {
    label: "Digital PR",
    title: "Media placements that build real authority.",
    description:
      "Digital PR is not just about press coverage — it's the foundation of entity recognition. When authoritative publications write about you, Google sees independent confirmation that you are a real, notable entity. Panel PR places editorial features and stories in top-tier magazines and publications worldwide.",
    disclaimer:
      "Publication availability varies. Placement is not guaranteed and depends on editorial standards, subject relevance and media interest.",
    media: [
      { id: "forbes", name: "Forbes", logoUrl: "", url: "https://www.forbes.com/" },
      { id: "techcrunch", name: "TechCrunch", logoUrl: "", url: "https://techcrunch.com/" },
      { id: "bloomberg", name: "Bloomberg", logoUrl: "", url: "https://www.bloomberg.com/" },
      { id: "time", name: "TIME", logoUrl: "", url: "https://time.com/" },
      { id: "nasdaq", name: "Nasdaq", logoUrl: "", url: "https://www.nasdaq.com/" },
      { id: "business-insider", name: "Business Insider", logoUrl: "", url: "https://www.businessinsider.com/" },
      { id: "harpers-bazaar", name: "Harper's Bazaar", logoUrl: "", url: "https://www.harpersbazaar.com/" },
      { id: "mashable", name: "Mashable", logoUrl: "", url: "https://mashable.com/" },
      { id: "entrepreneur", name: "Entrepreneur", logoUrl: "", url: "https://www.entrepreneur.com/" },
      { id: "fortune", name: "Fortune", logoUrl: "", url: "https://fortune.com/" },
      { id: "cnbc", name: "CNBC", logoUrl: "", url: "https://www.cnbc.com/" },
      { id: "reuters", name: "Reuters", logoUrl: "", url: "https://www.reuters.com/" },
      { id: "usa-today", name: "USA Today", logoUrl: "", url: "https://www.usatoday.com/" },
      { id: "wired", name: "WIRED", logoUrl: "", url: "https://www.wired.com/" },
      { id: "inc", name: "Inc.", logoUrl: "", url: "https://www.inc.com/" },
      { id: "fast-company", name: "Fast Company", logoUrl: "", url: "https://www.fastcompany.com/" },
      { id: "venturebeat", name: "VentureBeat", logoUrl: "", url: "https://venturebeat.com/" },
      { id: "financial-times", name: "Financial Times", logoUrl: "", url: "https://www.ft.com/" },
      { id: "wsj", name: "The Wall Street Journal", logoUrl: "", url: "https://www.wsj.com/" },
      { id: "vogue", name: "Vogue", logoUrl: "", url: "https://www.vogue.com/" },
    ],
  },
  entityAuthority: {
    label: "Entity & Search Authority",
    title: "Knowledge Panels, Digital PR and entity development work together.",
    description:
      "Google does not just look at one signal. It cross-references many. When all signals agree, you become a recognized entity in the Knowledge Graph.",
    items: [
      {
        id: "knowledge-panel",
        title: "Knowledge Panel",
        description:
          "The visible result — your verified identity card in Google Search that people see when they search your name.",
        icon: "CircleHelp",
      },
      {
        id: "digital-pr",
        title: "Digital PR",
        description:
          "The authority builder — editorial coverage in credible publications that proves notability and creates independent references.",
        icon: "Newspaper",
      },
      {
        id: "entity-development",
        title: "Entity Development",
        description:
          "The foundation — structured data, Wikidata, wiki profiles and consistent signals that tell Google you are one distinct entity.",
        icon: "Layers",
      },
    ],
  },
  ourWork: {
    label: "Our Work",
    title: "Real people. Real Knowledge Panels.",
    description: "Search any name below on Google, or open the live panel to verify.",
    items: [
      {
        id: "evan-rama",
        name: "Evan Rama",
        role: "Entrepreneur",
        imageUrl: "/images/evan-rama.jpeg",
        imageAlt: "Evan Rama Google Knowledge Panel",
        url: "https://share.google/3ejdc4Lk9wisq4CdJ",
      },
      {
        id: "paula-eleta-barisic",
        name: "Paula Eleta Barišić",
        role: "Model",
        imageUrl: "/images/paula-eleta-barisic.jpeg",
        imageAlt: "Paula Eleta Barišić Google Knowledge Panel",
        url: "https://share.google/NC3sBS8466hFD4z9d",
      },
      {
        id: "annette-clayton",
        name: "Annette Clayton",
        role: "Chairperson of Schneider Electric USA, Inc.",
        imageUrl: "/images/annette-clayton.jpeg",
        imageAlt: "Annette Clayton Google Knowledge Panel",
        url: "https://share.google/63yR2wQev5zuxDfQK",
      },
      {
        id: "hatem-mabrouk",
        name: "Hatem Mabrouk",
        role: "Professor",
        imageUrl: "/images/hatem-mabrouk.jpeg",
        imageAlt: "Hatem Mabrouk Google Knowledge Panel",
        url: "https://share.google/oQCDUg24Xid6EJBbd",
      },
      {
        id: "ernest-sturm",
        name: "Ernest Sturm",
        role: "Founder of Runway Influence",
        imageUrl: "/images/ernest-sturm.jpeg",
        imageAlt: "Ernest Sturm Google Knowledge Panel",
        url: "https://share.google/6GykIfk77iDOdiQAI",
      },
    ],
  },
  process: {
    label: "Our Process",
    title: "How we get you a Knowledge Panel",
    description:
      "A clear four-step sequence, built for the way Google verifies entities.",
    items: [
      {
        id: "audit",
        title: "Audit",
        description:
          "We analyze your search results, existing online presence and eligibility for a Knowledge Panel.",
      },
      {
        id: "build-sources",
        title: "Build Sources",
        description:
          "Wikipedia-grade pages, Wikidata entry, wiki profiles and magazine features create independent references.",
      },
      {
        id: "connect-signals",
        title: "Connect Signals",
        description:
          "Schema markup, structured data and consistent profiles tie every reference back to one distinct entity — you.",
      },
      {
        id: "claim-monitor",
        title: "Claim & Monitor",
        description:
          "You verify the panel through Google, and we keep it accurate with ongoing monitoring.",
      },
    ],
  },
  audience: {
    label: "Who We Work With",
    title: "Knowledge Panels for every kind of leader.",
    description:
      "Panel PR works with individuals and organizations who want to establish a recognized, authoritative presence in Google Search.",
    items: [
      { id: "founders", label: "Founders & CEOs" },
      { id: "executives", label: "Executives" },
      { id: "creators", label: "Creators & Influencers" },
      { id: "authors", label: "Authors & Speakers" },
      { id: "artists", label: "Musicians & Artists" },
      { id: "professionals", label: "Professionals" },
      { id: "politicians", label: "Politicians" },
      { id: "athletes", label: "Athletes" },
      { id: "brands", label: "Brands & Companies" },
      { id: "organizations", label: "Organizations" },
      { id: "public-figures", label: "Public Figures" },
      { id: "academics", label: "Academics & Researchers" },
    ],
  },
  founder: {
    label: "The Founder",
    stat: "500+",
    statLabel: "Knowledge Panels delivered",
    title: "Led by Shovon Ahmed",
    description:
      "Shovon Ahmed is the founder of Panel PR, established in 2024. He has personally helped over 500 founders, executives, creators, professionals and brands earn their Google Knowledge Panel. He works with clients across the UK, US, Middle East and South Asia, applying deep expertise in entity SEO, Knowledge Graph optimization and Digital PR strategy.",
    primaryCtaLabel: "Talk to Shovon →",
    primaryCtaHref: bookingUrl,
    secondaryCtaLabel: "Meet Shovon",
    secondaryCtaHref: "/shovon-ahmed/",
  },
  faq: {
    label: "Frequently Asked Questions",
    title: "Everything you need to know.",
    description:
      "Straight answers to the questions people ask most about Google Knowledge Panels and Digital PR.",
    items: [
      { id: "what-is-a-panel", question: "What is a Google Knowledge Panel?", answer: "A Google Knowledge Panel is an information box that appears in Google Search results when people search for a recognized person, company, organization, or other entity. It displays key information collected from trusted sources across the web — including your photo, bio, key facts and social profiles." },
      { id: "panel-cost", question: "How much does a Google Knowledge Panel cost?", answer: "Panel PR offers two packages: Basic at $499 for Knowledge Panel creation and verification, and Advanced at $799 which includes wiki pages, Wikidata entry, schema markup, Google Books listing, full online presence build and a lifetime guarantee. Both are one-time payments." },
      { id: "panel-timeline", question: "How long does it take to get a Google Knowledge Panel?", answer: "There is no fixed timeline. It can take weeks or months, depending on your existing online presence, public recognition, media coverage, and the availability of reliable information." },
      { id: "panel-eligibility", question: "Can anyone get a Google Knowledge Panel?", answer: "Not everyone automatically qualifies. Google generally creates Knowledge Panels for entities it recognizes as notable or sufficiently established through reliable information available online." },
      { id: "create-panel", question: "Can I create my own Google Knowledge Panel?", answer: "You cannot directly create or publish a Knowledge Panel through Google. However, you can develop your digital presence and provide Google with reliable information about your identity or organization. That is exactly what Panel PR helps with." },
      { id: "panel-vs-business-profile", question: "What is the difference between a Knowledge Panel and a Google Business Profile?", answer: "A Knowledge Panel represents an entity recognized by Google's Knowledge Graph. A Google Business Profile helps businesses manage their local business information, location, and customer interactions on Google. They serve different purposes." },
      { id: "panel-disappear", question: "Can a Google Knowledge Panel disappear?", answer: "Yes. Google may update, modify, or remove a Knowledge Panel if its systems no longer find sufficient supporting information. The Advanced package includes monitoring and a lifetime guarantee that covers rebuilding if anything changes." },
      { id: "wikipedia-guarantee", question: "Does having a Wikipedia page guarantee a Knowledge Panel?", answer: "No. A Wikipedia page does not guarantee a Knowledge Panel. Google considers information from multiple sources and independently determines whether to display one." },
      { id: "knowledge-graph", question: "What is the Google Knowledge Graph?", answer: "Google's Knowledge Graph is a system that helps Google understand real-world entities and the relationships between them. Knowledge Panels are one way Google presents information from this system." },
      { id: "ai-search", question: "Can a Knowledge Panel improve AI search visibility?", answer: "A well-established digital presence can support visibility across AI-powered search experiences. Reliable information, consistent entity references, and authoritative media coverage can help AI systems understand an entity." },
      { id: "guarantee", question: "Does Panel PR guarantee a Knowledge Panel?", answer: "Google alone decides who gets a Knowledge Panel. Panel PR improves the signals Google uses to recognize entities. We never promise an outcome Google controls. The Advanced package includes a lifetime guarantee that covers monitoring and rebuilding." },
      { id: "founder", question: "Who founded Panel PR?", answer: "Panel PR was founded in 2024 by Shovon Ahmed, who has personally delivered over 500 Google Knowledge Panels for founders, executives, creators, professionals and brands worldwide." },
    ],
  },
  finalCta: {
    title: "Search your name. See your panel.",
    description:
      "Book a free strategy call with Shovon Ahmed and find out if you qualify for a Google Knowledge Panel.",
    buttons: [
      {
        id: "book-call",
        label: "Book Your Free Call →",
        href: bookingUrl,
        style: "primary",
      },
      {
        id: "whatsapp",
        label: "WhatsApp Us",
        href: "https://wa.me/message/EM4EVKXATSS3M1",
        style: "secondary",
      },
    ],
  },
});

export function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cloneValue(value) {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, cloneValue(child)]),
    );
  }
  return value;
}

export function mergeHomeContent(input, base = DEFAULT_HOME_CONTENT) {
  if (input === undefined) return cloneValue(base);
  if (!isPlainObject(input) || !isPlainObject(base)) return input;

  return Object.fromEntries(
    Object.entries(base).map(([key, defaultValue]) => {
      if (!Object.hasOwn(input, key)) {
        return [key, cloneValue(defaultValue)];
      }

      const inputValue = input[key];
      return [
        key,
        isPlainObject(defaultValue) && isPlainObject(inputValue)
          ? mergeHomeContent(inputValue, /** @type {any} */ (defaultValue))
          : inputValue,
      ];
    }),
  );
}

export function mergeLegacyHeroContent(base, legacySettings) {
  const content = mergeHomeContent(undefined, base);
  if (
    typeof legacySettings?.heroTitle === "string" &&
    legacySettings.heroTitle.trim()
  ) {
    const words = legacySettings.heroTitle.trim().split(/\s+/);
    if (words.length < 2) {
      if (typeof legacySettings?.heroDescription === "string") {
        content.hero.description = legacySettings.heroDescription;
      }
      return content;
    }
    const splitAt = Math.max(1, words.length - 2);
    content.hero.heading = words.slice(0, splitAt).join(" ");
    content.hero.highlight = words.slice(splitAt).join(" ");
  }
  if (typeof legacySettings?.heroDescription === "string") {
    content.hero.description = legacySettings.heroDescription;
  }
  return content;
}

export function isValidContentUrl(value) {
  if (typeof value !== "string" || !value || value.length > 2048) return false;
  if (value.startsWith("/") && !value.startsWith("//")) {
    return !value.includes("\\") && !value.split("/").includes("..");
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateText(value, path, maxLength, optional = false) {
  if (optional && (value === undefined || value === null)) {
    return { value: "" };
  }
  if (typeof value !== "string") return { error: `${path} must be text.` };
  const normalized = value.trim();
  if (!optional && normalized.length === 0) {
    return { error: `${path} is required.` };
  }
  if (normalized.length > maxLength) {
    return { error: `${path} must be ${maxLength} characters or fewer.` };
  }
  return { value: normalized };
}

function validateTextFields(record, path, fields) {
  for (const [field, { max, optional = false, type = "text" }] of Object.entries(fields)) {
    const result = validateText(record[field], `${path}.${field}`, max, optional);
    if (result.error) return result.error;
    if (
      result.value &&
      ((type === "url" && !isValidContentUrl(result.value)) ||
        (type === "image" && !isValidContentUrl(result.value)))
    ) {
      return `${path}.${field} must be a secure HTTPS URL or a site path.`;
    }
    record[field] = result.value;
  }
}

function validateEntryList(value, path, maxItems, fields, validateExtra) {
  if (!Array.isArray(value)) return { error: `${path} must be a list.` };
  if (value.length > maxItems) {
    return { error: `${path} may contain at most ${maxItems} items.` };
  }

  const ids = new Set();
  const normalized = [];

  for (const [index, rawItem] of value.entries()) {
    if (!isPlainObject(rawItem)) {
      return { error: `${path}[${index}] must be an object.` };
    }
    const item = { ...rawItem };
    const id = validateText(item.id, `${path}[${index}].id`, 80);
    if (id.error) return id;
    if (ids.has(id.value)) {
      return { error: `${path} contains duplicate item IDs.` };
    }
    ids.add(id.value);
    item.id = id.value;

    const fieldsError = validateTextFields(item, `${path}[${index}]`, fields);
    if (fieldsError) return { error: fieldsError };
    const extraError = validateExtra?.(item, `${path}[${index}]`);
    if (extraError) return extraError;
    normalized.push(item);
  }

  return { value: normalized };
}

function validateStringList(value, path, maxItems, maxLength) {
  if (!Array.isArray(value)) return { error: `${path} must be a list.` };
  if (value.length > maxItems) {
    return { error: `${path} may contain at most ${maxItems} items.` };
  }

  const normalized = [];
  for (const [index, item] of value.entries()) {
    const result = validateText(item, `${path}[${index}]`, maxLength);
    if (result.error) return result;
    normalized.push(result.value);
  }
  return { value: normalized };
}

function validateSection(content, key, fields) {
  const section = content[key];
  if (!isPlainObject(section)) return { error: `homeContent.${key} must be an object.` };
  const error = validateTextFields(section, `homeContent.${key}`, fields);
  if (error) return { error };
}

export function validateHomeContent(input, base = DEFAULT_HOME_CONTENT) {
  if (!isPlainObject(input)) {
    return { error: "Homepage content must be an object." };
  }

  const content = mergeHomeContent(input, base);
  if (!isPlainObject(content)) {
    return { error: "Homepage content must be an object." };
  }

  const sections = {
    hero: {
      heading: { max: 120 },
      highlight: { max: 100 },
      description: { max: 700 },
      primaryCtaLabel: { max: 80 },
      primaryCtaHref: { max: 2048, type: "url" },
      secondaryCtaLabel: { max: 80 },
      secondaryCtaHref: { max: 2048, type: "url" },
    },
    publicationBar: { description: { max: 200 } },
    services: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
    },
    knowledgeShowcase: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
      imageUrl: { max: 2048, type: "image" },
      imageAlt: { max: 200 },
    },
    pricing: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
      footnote: { max: 700 },
      guaranteeLabel: { max: 120 },
    },
    digitalPr: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
      disclaimer: { max: 500 },
    },
    entityAuthority: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
    },
    ourWork: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 500 },
    },
    process: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 500 },
    },
    audience: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
    },
    founder: {
      label: { max: 80 },
      stat: { max: 40 },
      statLabel: { max: 120 },
      title: { max: 180 },
      description: { max: 1000 },
      primaryCtaLabel: { max: 80 },
      primaryCtaHref: { max: 2048, type: "url" },
      secondaryCtaLabel: { max: 80 },
      secondaryCtaHref: { max: 2048, type: "url" },
    },
    faq: {
      label: { max: 80 },
      title: { max: 180 },
      description: { max: 700 },
    },
    finalCta: { title: { max: 180 }, description: { max: 700 } },
  };

  for (const [key, fields] of Object.entries(sections)) {
    const result = validateSection(content, key, fields);
    if (result?.error) return result;
  }

  const lists = [
    ["hero.proof", content.hero.proof, 8, {
      value: { max: 80 },
      label: { max: 120 },
    }],
    ["hero.panel.facts", content.hero.panel?.facts, 12, {
      label: { max: 100 },
      value: { max: 160 },
    }],
    ["hero.panel.socialProfiles", content.hero.panel?.socialProfiles, 10, {
      label: { max: 80 },
      mark: { max: 10 },
      url: { max: 2048, type: "url", optional: true },
    }],
    ["publicationBar.items", content.publicationBar.items, 40, {
      name: { max: 100 },
    }],
    ["services.items", content.services.items, 12, {
      tag: { max: 80 },
      title: { max: 120 },
      description: { max: 500 },
      icon: { max: 60 },
    }],
    ["knowledgeShowcase.points", content.knowledgeShowcase.points, 12, {
      title: { max: 120 },
      description: { max: 500 },
    }],
    ["pricing.packages", content.pricing.packages, 8, {
      name: { max: 80 },
      description: { max: 500 },
      amount: { max: 40 },
      billingLabel: { max: 40 },
      buttonLabel: { max: 80 },
      buttonHref: { max: 2048, type: "url" },
    }],
    ["digitalPr.media", content.digitalPr.media, 40, {
      name: { max: 100 },
      logoUrl: { max: 2048, type: "image", optional: true },
      url: { max: 2048, type: "url" },
    }],
    ["entityAuthority.items", content.entityAuthority.items, 12, {
      title: { max: 120 },
      description: { max: 500 },
      icon: { max: 60 },
    }],
    ["ourWork.items", content.ourWork.items, 40, {
      name: { max: 120 },
      role: { max: 160 },
      imageUrl: { max: 2048, type: "image" },
      imageAlt: { max: 200 },
      url: { max: 2048, type: "url" },
    }],
    ["process.items", content.process.items, 12, {
      title: { max: 120 },
      description: { max: 500 },
    }],
    ["audience.items", content.audience.items, 50, {
      label: { max: 100 },
    }],
    ["faq.items", content.faq.items, 50, {
      question: { max: 240 },
      answer: { max: 1500 },
    }],
    ["finalCta.buttons", content.finalCta.buttons, 4, {
      label: { max: 100 },
      href: { max: 2048, type: "url" },
      style: { max: 20 },
    }],
  ];

  for (const [path, list, maxItems, fields] of lists) {
    const result = validateEntryList(list, `homeContent.${path}`, maxItems, fields, (item, itemPath) => {
      if (item.icon !== undefined && !LUCIDE_ICON_NAMES.includes(item.icon)) {
        return { error: `${itemPath}.icon is not in the available Lucide icon library.` };
      }
      if (item.featured !== undefined && typeof item.featured !== "boolean") {
        return { error: `${itemPath}.featured must be true or false.` };
      }
      if (item.style !== undefined && !["primary", "secondary"].includes(item.style)) {
        return { error: `${itemPath}.style is invalid.` };
      }
    });
    if (result.error) return result;
    const [section, listName] = path.split(".");
    if (path === "hero.panel.facts") content.hero.panel.facts = result.value;
    else if (path === "hero.panel.socialProfiles") {
      content.hero.panel.socialProfiles = result.value;
    }
    else content[section][listName] = result.value;
  }

  for (const [index, service] of content.services.items.entries()) {
    const result = validateStringList(
      service.bullets,
      `homeContent.services.items[${index}].bullets`,
      20,
      180,
    );
    if (result.error) return result;
    service.bullets = result.value;
  }

  for (const [index, plan] of content.pricing.packages.entries()) {
    const result = validateEntryList(
      plan.features,
      `homeContent.pricing.packages[${index}].features`,
      30,
      { label: { max: 160 } },
      (feature, path) => {
        if (typeof feature.included !== "boolean") {
          return { error: `${path}.included must be true or false.` };
        }
      },
    );
    if (result.error) return result;
    plan.features = result.value;
  }

  const panel = content.hero.panel;
  if (!isPlainObject(panel)) return { error: "homeContent.hero.panel must be an object." };
  const panelError = validateTextFields(panel, "homeContent.hero.panel", {
    name: { max: 120 },
    role: { max: 120 },
    verificationLabel: { max: 120 },
    profilesLabel: { max: 80 },
  });
  if (panelError) return { error: panelError };

  const recommended = validateText(
    content.pricing.recommendedPackage,
    "homeContent.pricing.recommendedPackage",
    80,
    true,
  );
  if (recommended.error) return recommended;
  if (
    recommended.value &&
    !content.pricing.packages.some((plan) => plan.id === recommended.value)
  ) {
    return {
      error: "homeContent.pricing.recommendedPackage must match an available package.",
    };
  }
  content.pricing.recommendedPackage = recommended.value;

  return { homeContent: content };
}

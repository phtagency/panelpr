/**
 * Shared, pure helpers for the Knowledge Panel checker.
 *
 * Client and server both import from here, so it must stay free of
 * `server-only` imports and of any secret.
 */

export const KG_MAX_QUERY_LENGTH = 120;
export const KG_DEFAULT_LIMIT = 20;
export const KG_MAX_LIMIT = 50;
export const KG_MAX_LANGUAGES = 4;

/** Languages offered in the picker (subset of the most-used Wikipedias). */
export const KG_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "pt", label: "Portuguese" },
  { code: "it", label: "Italian" },
  { code: "nl", label: "Dutch" },
  { code: "hi", label: "Hindi" },
  { code: "bn", label: "Bengali" },
  { code: "ar", label: "Arabic" },
  { code: "ru", label: "Russian" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "zh", label: "Chinese" },
  { code: "tr", label: "Turkish" },
  { code: "id", label: "Indonesian" },
];

const KG_LANGUAGE_CODES = new Set(KG_LANGUAGES.map((language) => language.code));

/** schema.org types the Knowledge Graph Search API accepts. */
export const KG_TYPES = [
  { value: "", label: "Any type" },
  { value: "Person", label: "Person" },
  { value: "Organization", label: "Organization" },
  { value: "Corporation", label: "Corporation" },
  { value: "Brand", label: "Brand" },
  { value: "LocalBusiness", label: "Local business" },
  { value: "EducationalOrganization", label: "School or university" },
  { value: "CreativeWork", label: "Creative work" },
  { value: "Book", label: "Book" },
  { value: "Movie", label: "Movie" },
  { value: "MusicGroup", label: "Music group" },
  { value: "TVSeries", label: "TV series" },
  { value: "SportsTeam", label: "Sports team" },
  { value: "GovernmentOrganization", label: "Government organization" },
  { value: "Place", label: "Place" },
  { value: "Event", label: "Event" },
];

const KG_TYPE_VALUES = new Set(
  KG_TYPES.map((type) => type.value).filter(Boolean),
);

// Google entity ids look like `/m/0123abcd` (Freebase) or `/g/11c1xh7dyw`.
const KG_ID_PATTERN = /^\/(?:m|g)\/[0-9a-z_]{1,40}$/;

/** `kg:/m/0dl567`, `/m/0dl567` and `/M/0DL567` all normalise to `/m/0dl567`. */
export function normalizeKnowledgeGraphId(value) {
  if (typeof value !== "string") return null;

  let id = value.trim();
  if (!id) return null;
  if (id.toLowerCase().startsWith("kg:")) id = id.slice(3);
  id = id.toLowerCase();

  return KG_ID_PATTERN.test(id) ? id : null;
}

export function isKnowledgeGraphId(value) {
  return normalizeKnowledgeGraphId(value) !== null;
}

/** Collapses whitespace and caps the length of a search query. */
export function normalizeQuery(value) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, KG_MAX_QUERY_LENGTH);
}

/** Valid, de-duplicated language codes; defaults to English. */
export function normalizeLanguages(values) {
  const list = Array.isArray(values)
    ? values
    : typeof values === "string"
      ? values.split(",")
      : [];

  const codes = [];
  for (const value of list) {
    const code = String(value ?? "").trim().toLowerCase();
    if (!code || !KG_LANGUAGE_CODES.has(code) || codes.includes(code)) continue;
    codes.push(code);
    if (codes.length >= KG_MAX_LANGUAGES) break;
  }

  return codes.length ? codes : ["en"];
}

export function normalizeTypes(values) {
  const list = Array.isArray(values)
    ? values
    : typeof values === "string"
      ? values.split(",")
      : [];

  const types = [];
  for (const value of list) {
    const type = String(value ?? "").trim();
    if (!type || !KG_TYPE_VALUES.has(type) || types.includes(type)) continue;
    types.push(type);
  }

  return types;
}

export function normalizeLimit(value) {
  const limit = Number(value);
  if (!Number.isFinite(limit) || limit < 1) return KG_DEFAULT_LIMIT;
  return Math.min(Math.floor(limit), KG_MAX_LIMIT);
}

/** Google search scoped to an entity id — the fastest way to eyeball a panel. */
export function knowledgePanelSearchUrl(kgid, { hl = "en", gl = "us" } = {}) {
  const id = normalizeKnowledgeGraphId(kgid);
  if (!id) return "https://www.google.com/";
  const params = new URLSearchParams({ kgmid: id, hl, gl });
  return `https://www.google.com/search?${params.toString()}`;
}

export function googleNewsUrl(name) {
  const query = encodeURIComponent(normalizeQuery(name) || "Google Knowledge Panel");
  return `https://news.google.com/search?q=${query}`;
}

export function googleTrendsUrl(name) {
  const query = encodeURIComponent(normalizeQuery(name) || "Google Knowledge Panel");
  return `https://trends.google.com/trends/explore?q=${query}`;
}

export function wikidataEntityUrl(qid) {
  if (typeof qid !== "string" || !/^Q\d+$/.test(qid)) {
    return "https://www.wikidata.org/";
  }
  return `https://www.wikidata.org/wiki/${qid}`;
}

/** `https://en.wikipedia.org/wiki/Taylor_Swift` → `en: Taylor Swift`. */
export function formatArticleLinkLabel(url) {
  if (typeof url !== "string") return "";
  const match = /^https?:\/\/([a-z-]+)\.wikipedia\.org\/wiki\/(.+)$/i.exec(url);
  if (!match) return url;
  const [, lang, title] = match;
  try {
    return `${lang}: ${decodeURIComponent(title).replaceAll("_", " ")}`;
  } catch {
    return `${lang}: ${title.replaceAll("_", " ")}`;
  }
}

export function isWikipediaUrl(url) {
  return typeof url === "string" && /^https?:\/\/[a-z-]+\.wikipedia\.org\//i.test(url);
}

import "server-only";
import {
  KG_DEFAULT_LIMIT,
  normalizeKnowledgeGraphId,
  normalizeLanguages,
  normalizeLimit,
  normalizeQuery,
  normalizeTypes,
} from "./knowledge-graph-shared";

const ENTITIES_ENDPOINT = "https://kgsearch.googleapis.com/v1/entities:search";
const WIKIDATA_ENDPOINT = "https://query.wikidata.org/sparql";
const REQUEST_TIMEOUT_MS = 8_000;

// Small per-instance cache. The Knowledge Graph API is free but rate-limited,
// and identical lookups are extremely common on a marketing page.
const CACHE_MAX_ENTRIES = 300;
const SEARCH_TTL_MS = 10 * 60_000;
const ENTITY_TTL_MS = 30 * 60_000;
const WIKIDATA_TTL_MS = 60 * 60_000;
const cache = new Map();

function readCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache(key, value, ttl) {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    cache.delete(cache.keys().next().value);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttl });
}

/** Test/dev helper: drop every cached Knowledge Graph response. */
export function clearKnowledgeGraphCache() {
  cache.clear();
}

export function getKnowledgeGraphConfigurationIssue() {
  const key = process.env.GOOGLE_KG_API_KEY;
  if (typeof key !== "string" || !key.trim()) {
    return "GOOGLE_KG_API_KEY is not configured, so the Knowledge Panel check cannot query Google.";
  }
  return null;
}

function getApiKey() {
  return (process.env.GOOGLE_KG_API_KEY ?? "").trim();
}

/* -------------------------------------------------------------------------- */
/* Normalisation                                                              */
/* -------------------------------------------------------------------------- */

/** `name` / `description`: a string, a `{ "@value", "@language" }`, or an array. */
function localizedValues(value) {
  if (typeof value === "string") return [{ language: null, value }];

  if (Array.isArray(value)) return value.flatMap(localizedValues);

  if (value && typeof value === "object" && typeof value["@value"] === "string") {
    return [
      {
        language: typeof value["@language"] === "string" ? value["@language"] : null,
        value: value["@value"],
      },
    ];
  }

  return [];
}

/** `detailedDescription`: one object or one per language. */
function localizedArticles(value) {
  if (!value) return [];

  const items = Array.isArray(value) ? value : [value];

  return items
    .filter((item) => item && typeof item.articleBody === "string")
    .map((item) => ({
      language: typeof item.inLanguage === "string" ? item.inLanguage : null,
      text: item.articleBody,
      url: typeof item.url === "string" ? item.url : null,
      license: typeof item.license === "string" ? item.license : null,
    }));
}

function pickLocalized(items, languages) {
  for (const language of languages) {
    const exact = items.find((item) => item.language === language);
    if (exact) return exact;
  }

  const base = languages[0]?.split("-")[0];
  const regional = items.find(
    (item) => item.language && item.language.split("-")[0] === base,
  );
  if (regional) return regional;

  return items.find((item) => item.language === null) ?? items[0] ?? null;
}

function stripKGPrefix(id) {
  if (typeof id !== "string") return null;
  return normalizeKnowledgeGraphId(id.startsWith("kg:") ? id.slice(3) : id);
}

function typeList(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string" && item !== "Thing");
  }
  if (typeof value === "string" && value !== "Thing") return [value];
  return [];
}

/** Turns one `itemListElement` into the shape the UI consumes. */
function normalizeResult(element, languages) {
  const result = element?.result ?? {};
  const id = stripKGPrefix(result["@id"]);
  if (!id) return null;

  const name = pickLocalized(localizedValues(result.name), languages);
  const description = pickLocalized(localizedValues(result.description), languages);
  const article = pickLocalized(localizedArticles(result.detailedDescription), languages);

  const image =
    result.image && typeof result.image.contentUrl === "string"
      ? {
          src: result.image.contentUrl,
          pageUrl: typeof result.image.url === "string" ? result.image.url : null,
          license:
            typeof result.image.license === "string" ? result.image.license : null,
        }
      : null;

  return {
    id,
    name: name?.value ?? id,
    description: description?.value ?? "",
    types: typeList(result["@type"]),
    score: Number.isFinite(Number(element?.resultScore))
      ? Math.round(Number(element.resultScore))
      : null,
    image,
    wikipediaUrl:
      article?.url && /^https?:\/\/[a-z-]+\.wikipedia\.org\//i.test(article.url)
        ? article.url
        : null,
    detailedDescription: article?.text ?? "",
    entityUrl:
      typeof result.url === "string" && /^https?:\/\//i.test(result.url)
        ? result.url
        : null,
    wikidataId: null,
  };
}

/* -------------------------------------------------------------------------- */
/* Knowledge Graph Search API                                                 */
/* -------------------------------------------------------------------------- */

async function queryEntities(params) {
  const url = new URL(ENTITIES_ENDPOINT);
  url.searchParams.set("key", getApiKey());

  for (const [name, value] of params) {
    url.searchParams.append(name, value);
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  if (response.status === 400 || response.status === 403) {
    throw new Error(
      "Google rejected the Knowledge Graph request. Check that GOOGLE_KG_API_KEY is valid and that the Knowledge Graph Search API is enabled.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `Google's Knowledge Graph API responded with ${response.status}.`,
    );
  }

  const payload = await response.json();
  return Array.isArray(payload?.itemListElement) ? payload.itemListElement : [];
}

/**
 * @param {object} [options]
 * @param {string} [options.query]
 * @param {string[]|string} [options.languages]
 * @param {string[]|string} [options.types]
 * @param {number|string} [options.limit]
 */
export async function searchKnowledgeGraph(options = {}) {
  const { query, languages, types, limit } = options;
  const term = normalizeQuery(query);
  if (!term) return { results: [], languages: ["en"] };

  const safeLanguages = normalizeLanguages(languages);
  const safeTypes = normalizeTypes(types);
  const safeLimit = normalizeLimit(limit ?? KG_DEFAULT_LIMIT);

  const cacheKey = `search:${safeLanguages.join(",")}:${safeTypes.join(",")}:${safeLimit}:${term}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const params = [
    ["query", term],
    ["limit", String(safeLimit)],
  ];
  for (const language of safeLanguages) params.push(["languages", language]);
  for (const type of safeTypes) params.push(["types", type]);

  const elements = await queryEntities(params);
  const results = elements
    .map((element) => normalizeResult(element, safeLanguages))
    .filter(Boolean)
    .sort((left, right) => (right.score ?? 0) - (left.score ?? 0));

  const value = { results, languages: safeLanguages };
  writeCache(cacheKey, value, SEARCH_TTL_MS);
  return value;
}


/**
 * @param {string} id
 * @param {object} [options]
 * @param {string[]|string} [options.languages]
 */
export async function getKnowledgeGraphEntity(id, options = {}) {
  const { languages } = options;
  const kgid = normalizeKnowledgeGraphId(id);
  if (!kgid) return null;

  const safeLanguages = normalizeLanguages(languages);
  const cacheKey = `entity:${safeLanguages.join(",")}:${kgid}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const params = [
    ["ids", kgid],
    ["limit", "1"],
  ];
  for (const language of safeLanguages) params.push(["languages", language]);

  const elements = await queryEntities(params);
  const entity = elements
    .map((element) => normalizeResult(element, safeLanguages))
    .find(Boolean);

  if (!entity) return null;

  // Every localisation, so the page can show one row per language exactly like
  // the original resolver does.
  const raw = elements[0]?.result ?? {};
  const localizations = [];
  const byLanguage = new Map();

  const entry = (language) => {
    const key = language ?? "default";
    if (!byLanguage.has(key)) {
      byLanguage.set(key, {
        language: key,
        name: "",
        description: "",
        article: null,
      });
      localizations.push(byLanguage.get(key));
    }
    return byLanguage.get(key);
  };

  for (const item of localizedValues(raw.name)) {
    entry(item.language ?? "default").name = item.value;
  }
  for (const item of localizedValues(raw.description)) {
    entry(item.language ?? "default").description = item.value;
  }
  for (const item of localizedArticles(raw.detailedDescription)) {
    entry(item.language ?? "default").article = {
      text: item.text,
      url: item.url,
      license: item.license,
    };
  }

  const value = {
    ...entity,
    localizations: localizations.sort((left, right) =>
      left.language.localeCompare(right.language),
    ),
  };

  writeCache(cacheKey, value, ENTITY_TTL_MS);
  return value;
}

/* -------------------------------------------------------------------------- */
/* Wikidata cross-check                                                       */
/* -------------------------------------------------------------------------- */

/** Only plain https Wikipedia article URLs are interpolated into SPARQL. */
function isSafeArticleUrl(url) {
  return (
    typeof url === "string" &&
    url.length < 400 &&
    /^https:\/\/[a-z-]+\.wikipedia\.org\/wiki\/[^\s<>"'{}|\\^`]+$/i.test(url)
  );
}

/**
 * Maps Wikipedia article URLs to Wikidata QIDs (`schema:about`) — the same
 * relation the original resolver uses for its "in Wikidata" filter.
 */
export async function findWikidataIds(articleUrls) {
  const urls = [...new Set(articleUrls.filter(isSafeArticleUrl))];
  if (!urls.length) return new Map();

  const cacheKey = `wikidata:${[...urls].sort().join("|")}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const values = urls.map((url) => `<${url}>`).join(" ");
  const sparql = `SELECT DISTINCT ?article ?item WHERE { VALUES ?article { ${values} } ?article schema:about ?item . }`;

  const response = await fetch(WIKIDATA_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/sparql-results+json",
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      // Wikimedia asks every client to identify itself.
      "User-Agent": "panelpr-knowledge-panel-check/1.0 (https://panelpr.com)",
    },
    body: new URLSearchParams({ query: sparql }).toString(),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Wikidata responded with ${response.status}.`);
  }

  const payload = await response.json();
  const bindings = Array.isArray(payload?.results?.bindings)
    ? payload.results.bindings
    : [];

  const map = new Map();
  for (const binding of bindings) {
    const article = binding?.article?.value;
    const entity = binding?.item?.value;
    if (typeof article !== "string" || typeof entity !== "string") continue;
    const qid = /\/entity\/(Q\d+)$/.exec(entity)?.[1];
    if (!qid) continue;
    map.set(article, qid);
  }

  writeCache(cacheKey, map, WIKIDATA_TTL_MS);
  return map;
}


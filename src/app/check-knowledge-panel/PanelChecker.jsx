"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Search } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import EmptyState from "@/components/ui/EmptyState";
import Field from "@/components/ui/Field";
import Skeleton from "@/components/ui/Skeleton";
import {
  KG_LANGUAGES,
  KG_TYPES,
  formatArticleLinkLabel,
  googleNewsUrl,
  googleTrendsUrl,
  knowledgePanelSearchUrl,
  normalizeKnowledgeGraphId,
  wikidataEntityUrl,
} from "@/lib/knowledge-graph-shared";

const controlClass =
  "mt-2 w-full rounded-control border border-line bg-page px-4 py-3 text-sm text-ink outline-none transition focus:border-brand";

function ResultSkeleton() {
  return (
    <li
      className="flex gap-4 rounded-2xl border border-line bg-surface p-5"
      aria-hidden="true"
    >
      <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-3.5 w-3/5" />
        <Skeleton className="h-3 w-full max-w-md" />
      </div>
    </li>
  );
}

function EntitySkeleton() {
  return (
    <div className="space-y-3 p-5" aria-hidden="true">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-3 w-full max-w-lg" />
      <Skeleton className="h-3 w-full max-w-md" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

function CopyButton({ value, label = "Copy ID" }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={copy} icon={copied ? Check : Copy}>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </Button>
  );
}

function ExternalLinkPill({ href, children, icon: Icon = ExternalLink }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand"
    >
      <Icon size={13} aria-hidden="true" />
      {children}
    </a>
  );
}

function LocalizationsTable({ entity }) {
  if (!entity.localizations?.length) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-line">
      <table className="w-full border-collapse text-left text-xs">
        <caption className="sr-only">
          Names and descriptions Google returned for this entity, by language
        </caption>
        <thead>
          <tr className="bg-surface-alt/70 text-[11px] uppercase tracking-[0.1em] text-muted">
            <th scope="col" className="px-3 py-2 font-semibold">
              Language
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Name
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Description
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {entity.localizations.map((row) => (
            <tr key={row.language} className="align-top">
              <th
                scope="row"
                className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-muted"
              >
                {row.language}
              </th>
              <td className="px-3 py-2 font-medium text-ink">{row.name || "—"}</td>
              <td className="px-3 py-2 text-ink-secondary">
                {row.description || "—"}
                {row.article?.url ? (
                  <a
                    href={row.article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-1 whitespace-nowrap font-semibold text-brand hover:underline"
                  >
                    → {formatArticleLinkLabel(row.article.url)}
                  </a>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EntityDetails({ entity }) {
  return (
    <div className="border-t border-line bg-surface-alt/40 px-5 py-5">
      <div className="flex flex-wrap items-start gap-4">
        {entity.image?.src ? (
          <a
            href={entity.image.pageUrl ?? entity.image.src}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 overflow-hidden rounded-xl border border-line bg-surface"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- remote Google image host is not in the optimiser allow-list */}
            <img
              src={entity.image.src}
              alt={entity.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-20 w-20 object-cover"
            />
          </a>
        ) : null}

        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-ink">{entity.name}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            {entity.detailedDescription || entity.description || "No description available."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton value={entity.id} label="Copy ID" />
            <ExternalLinkPill href={knowledgePanelSearchUrl(entity.id)}>
              Google Search
            </ExternalLinkPill>
            {entity.wikipediaUrl ? (
              <ExternalLinkPill href={entity.wikipediaUrl}>
                {formatArticleLinkLabel(entity.wikipediaUrl)}
              </ExternalLinkPill>
            ) : null}
            {entity.wikidataId ? (
              <ExternalLinkPill href={wikidataEntityUrl(entity.wikidataId)}>
                Wikidata {entity.wikidataId}
              </ExternalLinkPill>
            ) : null}
          </div>
        </div>
      </div>

      <LocalizationsTable entity={entity} />

      <div className="mt-4 flex flex-wrap gap-2">
        <ExternalLinkPill href={googleNewsUrl(entity.name)}>Google News</ExternalLinkPill>
        <ExternalLinkPill href={googleTrendsUrl(entity.name)}>Google Trends</ExternalLinkPill>
        {entity.entityUrl ? (
          <ExternalLinkPill href={entity.entityUrl}>Knowledge Graph source</ExternalLinkPill>
        ) : null}
      </div>
    </div>
  );
}


export default function PanelChecker({ bookingUrl }) {
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [type, setType] = useState("");
  const [onlyWikipedia, setOnlyWikipedia] = useState(false);
  const [onlyWikidata, setOnlyWikidata] = useState(false);

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [counts, setCounts] = useState(null);
  const [searchedFor, setSearchedFor] = useState("");

  const [openId, setOpenId] = useState(null);
  const [entities, setEntities] = useState({});
  const [entityStatus, setEntityStatus] = useState({});
  const [lookupId, setLookupId] = useState(null);

  const requestRef = useRef(0);

  const runSearch = useCallback(async (term, options) => {
    const query = term.trim();
    if (!query) {
      setError("Enter a name or brand to check.");
      setStatus("error");
      return;
    }

    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    setStatus("loading");
    setError("");
    setOpenId(null);

    try {
      const params = new URLSearchParams({ q: query, limit: "20" });
      params.append("lang", options.language);
      if (options.type) params.append("type", options.type);
      if (options.onlyWikipedia) params.set("wiki", "1");
      if (options.onlyWikidata) params.set("wd", "1");

      const response = await fetch(`/api/knowledge-panel?${params}`, {
        cache: "no-store",
      });
      const payload = await response.json().catch(() => ({}));
      if (requestRef.current !== requestId) return;

      if (!response.ok) {
        throw new Error(payload.error || "The check could not be completed.");
      }

      setResults(payload.results ?? []);
      setCounts(payload.counts ?? null);
      setSearchedFor(query);
      setStatus("done");
    } catch (searchError) {
      if (requestRef.current !== requestId) return;
      setError(
        searchError instanceof Error
          ? searchError.message
          : "The check could not be completed.",
      );
      setStatus("error");
    }
  }, []);

  function submit(event) {
    event.preventDefault();

    // The field accepts both a name and a Knowledge Graph ID — the original
    // resolver supports `#/m/…` deep links, this keeps the same ability.
    const asId = normalizeKnowledgeGraphId(name);
    if (asId) {
      setSearchedFor("");
      setResults([]);
      setCounts(null);
      setStatus("done");
      setLookupId(asId);
      loadEntity(asId);
      return;
    }

    setLookupId(null);
    runSearch(name, { language, type, onlyWikipedia, onlyWikidata });
  }

  function applyFilter(next) {
    const merged = { language, type, onlyWikipedia, onlyWikidata, ...next };
    if ("language" in next) setLanguage(merged.language);
    if ("type" in next) setType(merged.type);
    if ("onlyWikipedia" in next) setOnlyWikipedia(merged.onlyWikipedia);
    if ("onlyWikidata" in next) setOnlyWikidata(merged.onlyWikidata);
    if (searchedFor) runSearch(searchedFor, merged);
  }

  async function loadEntity(id) {
    if (entities[id] || entityStatus[id] === "loading") return;

    setEntityStatus((current) => ({ ...current, [id]: "loading" }));
    try {
      const params = new URLSearchParams({ id });
      params.append("lang", language);
      const response = await fetch(`/api/knowledge-panel?${params}`, {
        cache: "no-store",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || "Details are not available.");
      }
      setEntities((current) => ({ ...current, [id]: payload.entity }));
      setEntityStatus((current) => ({ ...current, [id]: "done" }));
    } catch (detailError) {
      setEntityStatus((current) => ({
        ...current,
        [id]:
          detailError instanceof Error ? detailError.message : "Details are not available.",
      }));
    }
  }

  async function toggleDetails(id) {
    if (openId === id) {
      setOpenId(null);
      return;
    }

    setOpenId(id);
    await loadEntity(id);
  }


  return (
    <div className="space-y-6">
      <form
        onSubmit={submit}
        className="rounded-3xl border border-line bg-surface p-6 sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)]">
          <Field
            id="kg-name"
            label="Your name or brand"
            value={name}
            onChange={setName}
            placeholder="e.g. Shovon Ahmed"
            maxLength={120}
            help="Exactly as it appears in Google — a person, company, book or channel."
            required
          />
          <div>
            <label htmlFor="kg-language" className="text-sm font-semibold text-ink">
              Language
            </label>
            <select
              id="kg-language"
              value={language}
              onChange={(event) => applyFilter({ language: event.target.value })}
              className={controlClass}
            >
              {KG_LANGUAGES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:items-end">
          <div>
            <label htmlFor="kg-type" className="text-sm font-semibold text-ink">
              Entity type
            </label>
            <select
              id="kg-type"
              value={type}
              onChange={(event) => applyFilter({ type: event.target.value })}
              className={controlClass}
            >
              {KG_TYPES.map((option) => (
                <option key={option.value || "any"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="flex flex-col gap-2 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <legend className="sr-only">Result filters</legend>
            <label className="inline-flex items-center gap-2 text-sm text-ink-secondary">
              <input
                type="checkbox"
                checked={onlyWikipedia}
                onChange={(event) =>
                  applyFilter({ onlyWikipedia: event.target.checked })
                }
                className="h-4 w-4 accent-[var(--brand)]"
              />
              Only entities with a Wikipedia article
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-ink-secondary">
              <input
                type="checkbox"
                checked={onlyWikidata}
                onChange={(event) => applyFilter({ onlyWikidata: event.target.checked })}
                className="h-4 w-4 accent-[var(--brand)]"
              />
              Only entities in Wikidata
            </label>
          </fieldset>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="submit" icon={Search} loading={status === "loading"}>
            Check my Knowledge Panel
          </Button>
          <p className="text-xs text-muted">
            Free, instant and read-only — nothing is stored.
          </p>
        </div>
      </form>


      <div aria-live="polite" className="space-y-4">
        {status === "error" ? (
          <Alert tone="danger" title="That check did not work">
            {error}
          </Alert>
        ) : null}

        {status === "loading" ? (
          <ul className="space-y-3" aria-busy="true">
            <span className="sr-only">Checking Google&apos;s Knowledge Graph</span>
            {[0, 1, 2].map((item) => (
              <ResultSkeleton key={item} />
            ))}
          </ul>
        ) : null}

        {status === "done" && lookupId ? (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            {entityStatus[lookupId] === "loading" ? (
              <EntitySkeleton />
            ) : entities[lookupId] ? (
              <EntityDetails entity={entities[lookupId]} />
            ) : (
              <p className="px-5 py-4 text-xs text-danger">
                {entityStatus[lookupId] ?? "That entity could not be loaded."}
              </p>
            )}
          </div>
        ) : null}

        {status === "done" && results.length ? (
          <>
            <div className="rounded-2xl border border-success/30 bg-success-bg px-5 py-4">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                <Badge tone="success">Entity found</Badge>
                Google&apos;s Knowledge Graph knows
                <span className="text-success">{searchedFor}</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {counts?.total
                  ? `We matched ${counts.total} ${counts.total === 1 ? "entity" : "entities"}`
                  : "We matched an entity"}
                {counts && counts.shown !== counts.total
                  ? `, ${counts.shown} after your filters`
                  : ""}
                . An entity is the foundation of a Knowledge Panel — open any match in
                Google Search to see whether the panel is already live.
              </p>
            </div>

            <ul className="space-y-3">
              {results.map((result) => (
                <li
                  key={result.id}
                  className="overflow-hidden rounded-2xl border border-line bg-surface"
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                    {result.image?.src ? (
                      <a
                        href={result.image.pageUrl ?? result.image.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 overflow-hidden rounded-xl border border-line bg-surface-alt"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- remote Google image host is not in the optimiser allow-list */}
                        <img
                          src={result.image.src}
                          alt={result.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 object-cover"
                        />
                      </a>
                    ) : null}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-ink">
                          {result.name}
                        </h3>
                        {result.types.slice(0, 2).map((item) => (
                          <Badge key={item} tone="neutral">
                            {item}
                          </Badge>
                        ))}
                        {result.wikipediaUrl ? <Badge tone="brand">Wikipedia</Badge> : null}
                        {result.wikidataId ? (
                          <Badge tone="success">{result.wikidataId}</Badge>
                        ) : null}
                      </div>

                      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                        {result.description ||
                          "No short description in the Knowledge Graph."}
                      </p>

                      <p className="mt-2 font-mono text-[11px] text-muted">{result.id}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <ExternalLinkPill href={knowledgePanelSearchUrl(result.id)}>
                          Open in Google
                        </ExternalLinkPill>
                        {result.wikipediaUrl ? (
                          <ExternalLinkPill href={result.wikipediaUrl}>
                            {formatArticleLinkLabel(result.wikipediaUrl)}
                          </ExternalLinkPill>
                        ) : null}
                        <CopyButton value={result.id} />
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => toggleDetails(result.id)}
                        >
                          {openId === result.id ? "Hide details" : "Show details"}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {openId === result.id ? (
                    entityStatus[result.id] === "loading" ? (
                      <EntitySkeleton />
                    ) : entityStatus[result.id] && entityStatus[result.id] !== "done" ? (
                      <p className="border-t border-line px-5 py-4 text-xs text-danger">
                        {entityStatus[result.id]}
                      </p>
                    ) : entities[result.id] ? (
                      <EntityDetails entity={entities[result.id]} />
                    ) : null
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        ) : null}


        {status === "done" && !results.length ? (
          <EmptyState
            icon={Search}
            title={`No Knowledge Graph entity found for “${searchedFor}”`}
            description="Google has not built an entity for this name yet, or your filters removed every match. An entity is what a Knowledge Panel is drawn from — building those signals is exactly what we do."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href={bookingUrl} external>
                  Book a free panel audit
                </ButtonLink>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    applyFilter({ onlyWikipedia: false, onlyWikidata: false, type: "" })
                  }
                >
                  Clear filters
                </Button>
              </div>
            }
          />
        ) : null}

        {status === "idle" ? (
          <p className="text-center text-xs text-muted">
            Tip: check the exact spelling people use when they search your name.
          </p>
        ) : null}
      </div>
    </div>
  );
}


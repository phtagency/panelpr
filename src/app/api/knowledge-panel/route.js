import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import {
  checkPublicRateLimit,
  getRateLimitHeaders,
  normalizeClientIp,
} from "@/lib/admin/rate-limit";
import {
  findWikidataIds,
  getKnowledgeGraphConfigurationIssue,
  getKnowledgeGraphEntity,
  searchKnowledgeGraph,
} from "@/lib/knowledge-graph";
import { normalizeQuery } from "@/lib/knowledge-graph-shared";

// A single visitor checking a handful of names is fine; a script hammering the
// endpoint is not, and the Google quota is shared by the whole site.
const CHECKS_PER_MINUTE = 20;

function json(body, status = 200, headers = {}) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export async function GET(request) {
  const startedAt = performance.now();
  const { searchParams } = new URL(request.url);

  const ip = normalizeClientIp(
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip"),
  );

  const rate = await checkPublicRateLimit(`kg:${ip}`, CHECKS_PER_MINUTE);
  if (!rate.allowed) {
    metric("knowledge_panel.requests", 1, { outcome: "rate_limited" });
    return json(
      {
        error:
          "Too many checks from this device. Please wait a minute and try again.",
        code: "RATE_LIMITED",
      },
      429,
      getRateLimitHeaders(rate),
    );
  }

  if (getKnowledgeGraphConfigurationIssue()) {
    // Logged server-side only: the public page shows a neutral message.
    console.error("Knowledge Panel check requested without GOOGLE_KG_API_KEY.");
    metric("knowledge_panel.requests", 1, { outcome: "unconfigured" });
    return json(
      {
        error:
          "The Knowledge Panel check is temporarily unavailable. Please try again later.",
        code: "NOT_CONFIGURED",
      },
      503,
    );
  }

  try {
    const id = searchParams.get("id");
    const languages = searchParams.getAll("lang");

    if (id) {
      const entity = await getKnowledgeGraphEntity(id, { languages });
      if (!entity) {
        metric("knowledge_panel.lookups", 1, { outcome: "empty" });
        return json({ error: "No Knowledge Graph entity has that ID." }, 404);
      }

      metric("knowledge_panel.lookups", 1, { outcome: "success" });
      metric(
        "knowledge_panel.lookup_duration_ms",
        performance.now() - startedAt,
        { outcome: "success" },
      );
      return json({ entity });
    }

    const query = normalizeQuery(searchParams.get("q") ?? "");
    if (!query) {
      return json({ error: "Enter a name to check." }, 400);
    }

    const { results, languages: usedLanguages } = await searchKnowledgeGraph({
      query,
      languages,
      types: searchParams.getAll("type"),
      limit: searchParams.get("limit"),
    });

    const onlyWikipedia = searchParams.get("wiki") === "1";
    const onlyWikidata = searchParams.get("wd") === "1";

    let filtered = results;
    if (onlyWikipedia) {
      filtered = filtered.filter((item) => item.wikipediaUrl);
    }

    if (onlyWikidata) {
      const map = await findWikidataIds(
        filtered.map((item) => item.wikipediaUrl).filter(Boolean),
      );
      filtered = filtered
        .filter((item) => item.wikipediaUrl && map.has(item.wikipediaUrl))
        .map((item) => ({
          ...item,
          wikidataId: map.get(item.wikipediaUrl) ?? null,
        }));
    }

    metric("knowledge_panel.searches", 1, { outcome: "success" });
    metric(
      "knowledge_panel.search_duration_ms",
      performance.now() - startedAt,
      { outcome: "success" },
    );

    return json({
      query,
      languages: usedLanguages,
      results: filtered,
      counts: { total: results.length, shown: filtered.length },
    });
  } catch (error) {
    console.error("Knowledge Panel check failed.", {
      name: error instanceof Error ? error.name : typeof error,
    });
    metric("knowledge_panel.requests", 1, { outcome: "error" });
    return json(
      {
        error:
          "The Knowledge Panel check could not be completed. Please try again in a moment.",
        code: "UPSTREAM_ERROR",
      },
      502,
    );
  }
}

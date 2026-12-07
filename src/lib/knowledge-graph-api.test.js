import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearKnowledgeGraphCache,
  findWikidataIds,
  getKnowledgeGraphConfigurationIssue,
  getKnowledgeGraphEntity,
  searchKnowledgeGraph,
} from "./knowledge-graph.js";

const originalFetch = global.fetch;

function kgResponse(items) {
  return new Response(JSON.stringify({ itemListElement: items }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

const taylor = {
  result: {
    "@id": "kg:/m/0dl567",
    name: "Taylor Swift",
    "@type": ["Person", "Thing"],
    description: "American singer-songwriter",
    image: {
      contentUrl: "https://encrypted-tbn0.gstatic.com/images?q=taylor",
      url: "https://commons.wikimedia.org/wiki/File:Taylor_Swift.jpg",
      license: "https://creativecommons.org/licenses/by-sa/3.0",
    },
    detailedDescription: {
      articleBody: "Taylor Alison Swift is an American singer-songwriter.",
      url: "https://en.wikipedia.org/wiki/Taylor_Swift",
      license: "https://creativecommons.org/licenses/by-sa/3.0",
    },
    url: "http://www.freebase.com/m/0dl567",
  },
  resultScore: 1234.6,
};

describe("knowledge graph configuration", () => {
  afterEach(() => {
    delete process.env.GOOGLE_KG_API_KEY;
  });

  it("reports the missing key", () => {
    delete process.env.GOOGLE_KG_API_KEY;
    expect(getKnowledgeGraphConfigurationIssue()).toContain("GOOGLE_KG_API_KEY");

    process.env.GOOGLE_KG_API_KEY = "key";
    expect(getKnowledgeGraphConfigurationIssue()).toBeNull();
  });
});

describe("searchKnowledgeGraph", () => {
  beforeEach(() => {
    process.env.GOOGLE_KG_API_KEY = "test-key";
    clearKnowledgeGraphCache();
    global.fetch = vi.fn(async () => kgResponse([taylor]));
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.GOOGLE_KG_API_KEY;
    clearKnowledgeGraphCache();
  });

  it("normalises a single-language result", async () => {
    const { results } = await searchKnowledgeGraph({ query: "Taylor Swift" });
    const [first] = results;

    expect(first.id).toBe("/m/0dl567");
    expect(first.name).toBe("Taylor Swift");
    expect(first.description).toBe("American singer-songwriter");
    expect(first.types).toEqual(["Person"]);
    expect(first.score).toBe(1235);
    expect(first.wikipediaUrl).toBe("https://en.wikipedia.org/wiki/Taylor_Swift");
    expect(first.entityUrl).toBe("http://www.freebase.com/m/0dl567");
    expect(first.image.src).toContain("gstatic.com");
  });

  it("sends one `languages` and one `types` parameter per value", async () => {
    const fetchMock = vi.fn(async (_input, _init) => kgResponse([taylor]));
    global.fetch = fetchMock;

    await searchKnowledgeGraph({
      query: "Taylor Swift",
      languages: ["en", "es"],
      types: ["Person"],
      limit: "5",
    });

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.searchParams.get("key")).toBe("test-key");
    expect(url.searchParams.get("query")).toBe("Taylor Swift");
    expect(url.searchParams.getAll("languages")).toEqual(["en", "es"]);
    expect(url.searchParams.getAll("types")).toEqual(["Person"]);
    expect(url.searchParams.get("limit")).toBe("5");
  });

  it("caches identical searches", async () => {
    await searchKnowledgeGraph({ query: "Taylor Swift" });
    await searchKnowledgeGraph({ query: "Taylor Swift" });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("returns an empty result for a blank query without calling Google", async () => {
    const { results } = await searchKnowledgeGraph({ query: "   " });
    expect(results).toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("surfaces a helpful error for a rejected key", async () => {
    global.fetch = vi.fn(async () => new Response("{}", { status: 403 }));
    await expect(searchKnowledgeGraph({ query: "Nope" })).rejects.toThrow(
      /GOOGLE_KG_API_KEY/,
    );
  });
});

describe("searchKnowledgeGraph language handling", () => {
  beforeEach(() => {
    process.env.GOOGLE_KG_API_KEY = "test-key";
    clearKnowledgeGraphCache();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.GOOGLE_KG_API_KEY;
    clearKnowledgeGraphCache();
  });

  it("handles multi-language arrays and prefers the requested language", async () => {
    global.fetch = vi.fn(async () =>
      kgResponse([
        {
          result: {
            "@id": "/g/11c1xh7dyw",
            name: [
              { "@value": "Taylor Swift", "@language": "en" },
              { "@value": "Taylor Swift", "@language": "es" },
            ],
            description: [{ "@value": "Cantante", "@language": "es" }],
            "@type": "Person",
            detailedDescription: [
              {
                inLanguage: "es",
                articleBody: "Taylor Alison Swift es una cantante.",
                url: "https://es.wikipedia.org/wiki/Taylor_Swift",
                license: "CC",
              },
            ],
          },
          resultScore: 10,
        },
      ]),
    );

    const { results } = await searchKnowledgeGraph({
      query: "Taylor Swift",
      languages: ["es"],
    });

    expect(results[0].name).toBe("Taylor Swift");
    expect(results[0].description).toBe("Cantante");
    expect(results[0].types).toEqual(["Person"]);
    expect(results[0].wikipediaUrl).toBe("https://es.wikipedia.org/wiki/Taylor_Swift");
  });

  it("drops entries without an entity id", async () => {
    global.fetch = vi.fn(async () => kgResponse([{ result: { name: "Broken" } }]));
    const { results } = await searchKnowledgeGraph({ query: "Broken" });
    expect(results).toEqual([]);
  });
});

describe("getKnowledgeGraphEntity", () => {
  beforeEach(() => {
    process.env.GOOGLE_KG_API_KEY = "test-key";
    clearKnowledgeGraphCache();
    global.fetch = vi.fn(async () =>
      kgResponse([
        {
          result: {
            "@id": "kg:/m/0dl567",
            name: [
              { "@value": "Taylor Swift", "@language": "en" },
              { "@value": "Taylor Swift", "@language": "fr" },
            ],
            description: [
              { "@value": "Singer", "@language": "en" },
              { "@value": "Chanteuse", "@language": "fr" },
            ],
            "@type": ["Person"],
          },
          resultScore: 100,
        },
      ]),
    );
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.GOOGLE_KG_API_KEY;
    clearKnowledgeGraphCache();
  });

  it("returns every localisation sorted by language", async () => {
    const entity = await getKnowledgeGraphEntity("/m/0dl567", { languages: ["en"] });
    expect(entity.id).toBe("/m/0dl567");
    expect(entity.localizations.map((row) => row.language)).toEqual(["en", "fr"]);
    expect(entity.localizations[1].description).toBe("Chanteuse");
  });

  it("rejects an invalid id without calling Google", async () => {
    expect(await getKnowledgeGraphEntity("not-an-id")).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

describe("findWikidataIds", () => {
  beforeEach(() => {
    clearKnowledgeGraphCache();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    clearKnowledgeGraphCache();
  });

  it("maps wikipedia articles to QIDs", async () => {
    const fetchMock = vi.fn(async (_input, _init) =>
      new Response(
        JSON.stringify({
          results: {
            bindings: [
              {
                article: { value: "https://en.wikipedia.org/wiki/Taylor_Swift" },
                item: { value: "http://www.wikidata.org/entity/Q26876" },
              },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    global.fetch = fetchMock;

    const map = await findWikidataIds([
      "https://en.wikipedia.org/wiki/Taylor_Swift",
      "https://example.com/not-wikipedia",
    ]);

    expect(map.get("https://en.wikipedia.org/wiki/Taylor_Swift")).toBe("Q26876");
    expect(map.size).toBe(1);

    const body = fetchMock.mock.calls[0]?.[1]?.body;
    expect(String(body)).toContain("Taylor_Swift");
    expect(String(body)).not.toContain("example.com");
  });

  it("skips the request when there is nothing safe to query", async () => {
    global.fetch = vi.fn();
    const map = await findWikidataIds(['https://x.org/"><script>']);
    expect(map.size).toBe(0);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});


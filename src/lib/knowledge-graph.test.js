import { describe, expect, it } from "vitest";
import {
  formatArticleLinkLabel,
  isWikipediaUrl,
  knowledgePanelSearchUrl,
  normalizeKnowledgeGraphId,
  normalizeLanguages,
  normalizeLimit,
  normalizeQuery,
  normalizeTypes,
  wikidataEntityUrl,
} from "./knowledge-graph-shared.js";

describe("normalizeKnowledgeGraphId", () => {
  it("accepts Freebase and Knowledge Graph ids", () => {
    expect(normalizeKnowledgeGraphId("/m/0dl567")).toBe("/m/0dl567");
    expect(normalizeKnowledgeGraphId("/g/11c1xh7dyw")).toBe("/g/11c1xh7dyw");
  });

  it("strips the `kg:` prefix and lowercases", () => {
    expect(normalizeKnowledgeGraphId("kg:/m/0DL567")).toBe("/m/0dl567");
    expect(normalizeKnowledgeGraphId("  /M/0dl567  ")).toBe("/m/0dl567");
  });

  it("rejects anything that is not an entity id", () => {
    for (const value of [
      "",
      "Taylor Swift",
      "/x/123",
      "m/0dl567",
      "/m/",
      "/m/0dl567/extra",
      null,
      undefined,
      42,
    ]) {
      expect(normalizeKnowledgeGraphId(value)).toBeNull();
    }
  });
});

describe("normalizeQuery", () => {
  it("collapses whitespace and trims", () => {
    expect(normalizeQuery("  Shovon    Ahmed  ")).toBe("Shovon Ahmed");
  });

  it("caps the length and handles non-strings", () => {
    expect(normalizeQuery("a".repeat(500))).toHaveLength(120);
    expect(normalizeQuery(null)).toBe("");
    expect(normalizeQuery(12)).toBe("");
  });
});

describe("normalizeLanguages", () => {
  it("defaults to English", () => {
    expect(normalizeLanguages()).toEqual(["en"]);
    expect(normalizeLanguages([])).toEqual(["en"]);
  });

  it("keeps only supported, unique codes and caps the list", () => {
    expect(normalizeLanguages(["es", "ES", "fr", "xx"])).toEqual(["es", "fr"]);
    expect(normalizeLanguages("en,de")).toEqual(["en", "de"]);
    expect(normalizeLanguages(["en", "es", "fr", "de", "pt", "it"])).toHaveLength(4);
  });

  it("drops unsupported codes entirely", () => {
    expect(normalizeLanguages(["xx", "yy"])).toEqual(["en"]);
  });
});

describe("normalizeTypes", () => {
  it("keeps known schema.org types", () => {
    expect(normalizeTypes(["Person", "Organization"])).toEqual([
      "Person",
      "Organization",
    ]);
  });

  it("drops unknown values and duplicates", () => {
    expect(normalizeTypes(["Person", "Person", "Nope", "", null])).toEqual([
      "Person",
    ]);
    expect(normalizeTypes()).toEqual([]);
  });
});

describe("normalizeLimit", () => {
  it("defaults and clamps", () => {
    expect(normalizeLimit()).toBe(20);
    expect(normalizeLimit("0")).toBe(20);
    expect(normalizeLimit("500")).toBe(50);
    expect(normalizeLimit("12")).toBe(12);
  });
});

describe("links", () => {
  it("builds a kgmid search url", () => {
    expect(knowledgePanelSearchUrl("/m/0dl567")).toBe(
      "https://www.google.com/search?kgmid=%2Fm%2F0dl567&hl=en&gl=us",
    );
    expect(knowledgePanelSearchUrl("nonsense")).toBe("https://www.google.com/");
  });

  it("builds wikidata urls", () => {
    expect(wikidataEntityUrl("Q26876")).toBe("https://www.wikidata.org/wiki/Q26876");
    expect(wikidataEntityUrl("nope")).toBe("https://www.wikidata.org/");
  });

  it("formats wikipedia links", () => {
    expect(
      formatArticleLinkLabel("https://en.wikipedia.org/wiki/Taylor_Swift"),
    ).toBe("en: Taylor Swift");
    expect(formatArticleLinkLabel("https://example.com/a")).toBe(
      "https://example.com/a",
    );
    expect(isWikipediaUrl("https://de.wikipedia.org/wiki/X")).toBe(true);
    expect(isWikipediaUrl("https://example.com/wiki/X")).toBe(false);
  });
});

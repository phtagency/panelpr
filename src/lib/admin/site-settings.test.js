import { describe, expect, it } from "vitest";
import { validateSiteSettings, DEFAULT_SITE_SETTINGS } from "./site-settings.js";

describe("validateSiteSettings", () => {
  it("accepts a valid full settings object", () => {
    const result = validateSiteSettings(DEFAULT_SITE_SETTINGS);
    expect(result.error).toBeUndefined();
    expect(result.settings).toBeDefined();
    expect(result.settings.homeContent).toEqual(DEFAULT_SITE_SETTINGS.homeContent);
  });

  it("accepts partial payloads merged over defaults", () => {
    const result = validateSiteSettings({ siteName: "New Name" });
    expect(result.error).toBeUndefined();
    expect(result.settings.siteName).toBe("New Name");
    expect(result.settings.heroTitle).toBe(DEFAULT_SITE_SETTINGS.heroTitle);
  });

  it("merges partial homepage edits without resetting other content", () => {
    const result = validateSiteSettings({
      homeContent: {
        services: { title: "Updated services" },
      },
    });

    expect(result.error).toBeUndefined();
    expect(result.settings.homeContent.services.title).toBe("Updated services");
    expect(result.settings.homeContent.services.items).toEqual(
      DEFAULT_SITE_SETTINGS.homeContent.services.items,
    );
    expect(result.settings.homeContent.faq.items).toEqual(
      DEFAULT_SITE_SETTINGS.homeContent.faq.items,
    );
  });

  it("migrates the legacy hero heading into dark and highlighted lines", () => {
    const result = validateSiteSettings({
      heroTitle: "Your Name Deserves a Knowledge Panel.",
    });

    expect(result.error).toBeUndefined();
    expect(result.settings.homeContent.hero.heading).toBe("Your Name Deserves a");
    expect(result.settings.homeContent.hero.highlight).toBe("Knowledge Panel.");
  });

  it("rejects unavailable icons and invalid homepage URLs", () => {
    const service = DEFAULT_SITE_SETTINGS.homeContent.services.items[0];
    const badIcon = validateSiteSettings({
      homeContent: {
        services: { items: [{ ...service, icon: "NotALucideIcon" }] },
      },
    });
    expect(badIcon.error).toContain("Lucide icon library");

    const badUrl = validateSiteSettings({
      homeContent: {
        hero: { primaryCtaHref: "javascript:alert(1)" },
      },
    });
    expect(badUrl.error).toContain("primaryCtaHref");
  });

  it("requires a destination URL for each Digital PR publication", () => {
    const result = validateSiteSettings({
      homeContent: {
        digitalPr: {
          media: [
            {
              ...DEFAULT_SITE_SETTINGS.homeContent.digitalPr.media[0],
              url: "",
            },
          ],
        },
      },
    });

    expect(result.error).toContain("homeContent.digitalPr.media[0].url");
  });

  it("reports invalid nested fields and permits optional social URLs", () => {
    const invalidPanel = validateSiteSettings({
      homeContent: {
        hero: { panel: { name: 12 } },
      },
    });
    expect(invalidPanel.error).toContain("homeContent.hero.panel.name");

    const optionalUrl = validateSiteSettings({
      homeContent: {
        hero: {
          panel: {
            socialProfiles: [
              { id: "profile", label: "Profile", mark: "P" },
            ],
          },
        },
      },
    });
    expect(optionalUrl.error).toBeUndefined();
    expect(
      optionalUrl.settings.homeContent.hero.panel.socialProfiles[0].url,
    ).toBe("");
  });

  it("requires the recommended pricing package to exist", () => {
    const result = validateSiteSettings({
      homeContent: {
        pricing: { recommendedPackage: "missing-package" },
      },
    });

    expect(result.error).toContain("recommendedPackage");
  });

  it("rejects non-object input", () => {
    expect(validateSiteSettings(null).error).toBeDefined();
    expect(validateSiteSettings("string").error).toBeDefined();
    expect(validateSiteSettings([1, 2]).error).toBeDefined();
  });

  it("rejects non-string values", () => {
    const result = validateSiteSettings({ siteName: 123 });
    expect(result.error).toContain("siteName");
  });

  it("rejects empty required fields", () => {
    const result = validateSiteSettings({ siteName: "" });
    expect(result.error).toContain("siteName");
  });

  it("rejects fields over their limit", () => {
    const result = validateSiteSettings({
      siteName: "a".repeat(81),
    });
    expect(result.error).toContain("siteName");
  });

  it("trims whitespace from values", () => {
    const result = validateSiteSettings({ siteName: "  Panel PR  " });
    expect(result.error).toBeUndefined();
    expect(result.settings.siteName).toBe("Panel PR");
  });

  it("rejects invalid logo URLs", () => {
    const result = validateSiteSettings({ logoUrl: "ftp://example.com/logo.png" });
    expect(result.error).toContain("Logo URL");
  });

  it("accepts valid logo URLs", () => {
    const result = validateSiteSettings({
      logoUrl: "https://example.com/logo.png",
    });
    expect(result.error).toBeUndefined();
  });

  it("accepts site-relative logo paths", () => {
    const result = validateSiteSettings({ logoUrl: "/images/logo.png" });
    expect(result.error).toBeUndefined();
  });
});
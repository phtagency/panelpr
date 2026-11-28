import { describe, expect, it } from "vitest";
import { validateSiteSettings, DEFAULT_SITE_SETTINGS } from "./site-settings.js";

describe("validateSiteSettings", () => {
  it("accepts a valid full settings object", () => {
    const result = validateSiteSettings(DEFAULT_SITE_SETTINGS);
    expect(result.error).toBeUndefined();
    expect(result.settings).toBeDefined();
  });

  it("accepts partial payloads merged over defaults", () => {
    const result = validateSiteSettings({ siteName: "New Name" });
    expect(result.error).toBeUndefined();
    expect(result.settings.siteName).toBe("New Name");
    expect(result.settings.heroTitle).toBe(DEFAULT_SITE_SETTINGS.heroTitle);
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
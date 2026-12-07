import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { metric } from "@vercel/functions";
import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";
import {
  DEFAULT_SITE_SETTINGS,
  SITE_SETTING_FIELDS,
  SITE_SETTING_LIMITS,
  isValidLogoUrl,
  mergeSiteSettings,
} from "./site-settings-shared";
import {
  mergeHomeContent,
  mergeLegacyHeroContent,
  validateHomeContent,
} from "./home-content-shared";

export { DEFAULT_SITE_SETTINGS };

export function validateSiteSettings(input, base = DEFAULT_SITE_SETTINGS) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { error: "Submit site settings as a JSON object." };
  }

  const settings = mergeSiteSettings(base);

  for (const key of SITE_SETTING_FIELDS) {
    if (!(key in input)) continue;

    const value = input[key];
    if (typeof value !== "string") {
      return { error: `${key} must be text.` };
    }

    const normalized = value.trim();
    const limit = SITE_SETTING_LIMITS[key];
    if (!normalized || normalized.length > limit) {
      return { error: `${key} must be between 1 and ${limit} characters.` };
    }

    settings[key] = normalized;
  }

  if (!isValidLogoUrl(settings.logoUrl)) {
    return {
      error: "Logo URL must be a site path or a secure HTTPS image URL.",
    };
  }

  let homeContent = settings.homeContent;
  if (Object.hasOwn(input, "homeContent")) {
    homeContent = mergeHomeContent(input.homeContent, settings.homeContent);
  } else if (Object.hasOwn(input, "heroTitle") || Object.hasOwn(input, "heroDescription")) {
    homeContent = mergeLegacyHeroContent(settings.homeContent, input);
  }

  const homeValidation = validateHomeContent(homeContent);
  if (!homeValidation.homeContent) return { error: homeValidation.error };
  settings.homeContent = homeValidation.homeContent;

  return { settings };
}

export async function getStoredSiteSettingsWithMeta() {
  const startedAt = performance.now();

  try {
    const document = await (await getMongoDb())
      .collection("site_settings")
      .findOne({ _id: "site" });

    if (!document) {
      metric("site.settings.mongo_reads", 1, { outcome: "success" });
      return {
        settings: DEFAULT_SITE_SETTINGS,
        updatedAt: null,
        updatedBy: null,
      };
    }

    const result = validateSiteSettings(document.settings, DEFAULT_SITE_SETTINGS);
    if (!result.settings) {
      // Never destroy stored content from a read path: fall back to defaults,
      // keep the document for inspection and report the problem in metrics.
      metric("site.settings.invalid_document", 1, { outcome: "error" });
      console.error("Stored site settings are invalid:", result.error);
      return {
        settings: DEFAULT_SITE_SETTINGS,
        updatedAt: document.updatedAt?.toISOString?.() ?? null,
        updatedBy: document.updatedBy ?? null,
      };
    }

    metric("site.settings.mongo_reads", 1, { outcome: "success" });
    return {
      settings: result.settings,
      updatedAt: document.updatedAt?.toISOString?.() ?? null,
      updatedBy: document.updatedBy ?? null,
    };
  } catch (error) {
    metric("site.settings.mongo_reads", 1, { outcome: "error" });
    throw error;
  } finally {
    metric(
      "site.settings.mongo_read_duration_ms",
      performance.now() - startedAt,
    );
  }
}

export async function getStoredSiteSettings() {
  const { settings } = await getStoredSiteSettingsWithMeta();
  return settings;
}

export const getPublicSiteSettings = cache(async () => {
  return (await getSiteSettingsWithMeta()).settings;
});

/**
 * Settings plus the last-saved metadata. Cached per request, so the layout,
 * header, footer, homepage and JSON-LD all share a single MongoDB read.
 */
export const getSiteSettingsWithMeta = cache(async () => {
  if (!hasMongoConfiguration()) {
    return { settings: DEFAULT_SITE_SETTINGS, updatedAt: null, updatedBy: null };
  }

  await io();
  return getStoredSiteSettingsWithMeta();
});

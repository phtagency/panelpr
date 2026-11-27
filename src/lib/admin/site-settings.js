import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { metric } from "@vercel/functions";
import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";

export const DEFAULT_SITE_SETTINGS = Object.freeze({
  siteName: "Panel PR",
  logoUrl: "/images/logo-icon.png",
  heroTitle: "Your Name Deserves a Knowledge Panel.",
  heroDescription:
    "Panel PR builds your Google Knowledge Panel and amplifies your authority with Digital PR placements in top-tier publications — so when people search your name, they see credibility.",
  browserTitle: "Panel PR | Google Knowledge Panel & Digital PR Agency",
  metaDescription:
    "Panel PR builds Google Knowledge Panels and places Digital PR in top-tier publications. 500+ Knowledge Panels delivered. Founded by Shovon Ahmed in 2024. Plans from $499.",
});

const fieldLimits = {
  siteName: 80,
  logoUrl: 2048,
  heroTitle: 180,
  heroDescription: 500,
  browserTitle: 160,
  metaDescription: 320,
};

function isValidLogoUrl(value) {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return !value.includes("\\") && !value.includes("..");
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateSiteSettings(input) {
  if (
    typeof input !== "object" ||
    input === null ||
    Array.isArray(input) ||
    Object.keys(input).length !== Object.keys(DEFAULT_SITE_SETTINGS).length ||
    Object.keys(input).some((key) => !(key in DEFAULT_SITE_SETTINGS))
  ) {
    return { error: "Submit all supported site settings." };
  }

  const settings = {};

  for (const [key, limit] of Object.entries(fieldLimits)) {
    const value = input[key];
    if (typeof value !== "string") {
      return { error: `${key} must be text.` };
    }

    const normalized = value.trim();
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

  return { settings };
}

export async function getStoredSiteSettings() {
  const startedAt = performance.now();

  try {
    const settingsDocument = await (await getMongoDb())
      .collection("site_settings")
      .findOne({ _id: "site" });

    if (!settingsDocument) {
      metric("site.settings.mongo_reads", 1, { outcome: "success" });
      return DEFAULT_SITE_SETTINGS;
    }

    const result = validateSiteSettings(settingsDocument.settings);
    if (!result.settings) {
      // If stored settings are invalid, remove the invalid document and use defaults
      try {
        await (await getMongoDb())
          .collection("site_settings")
          .deleteOne({ _id: "site" });
        metric("site.settings.invalid_document_removed", 1, { outcome: "success" });
      } catch (cleanupError) {
        metric("site.settings.invalid_document_removed", 1, { outcome: "error" });
        console.error("Failed to remove invalid site settings document:", cleanupError);
      }
      return DEFAULT_SITE_SETTINGS;
    }

    metric("site.settings.mongo_reads", 1, { outcome: "success" });
    return result.settings;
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

export const getPublicSiteSettings = cache(async () => {
  if (!hasMongoConfiguration()) return DEFAULT_SITE_SETTINGS;

  await io();
  return getStoredSiteSettings();
});

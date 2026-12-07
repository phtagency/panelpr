import { metric } from "@vercel/functions";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getRequestAdmin, getRequestAdminVerified, isSameOriginRequest } from "@/lib/admin/request";
import {
  getStoredSiteSettings,
  validateSiteSettings,
} from "@/lib/admin/site-settings";
import { getMongoDb } from "@/lib/mongodb";

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function recordSettingsMetric(operation, outcome, startedAt) {
  metric(`admin.settings.${operation}`, 1, { outcome });
  metric(
    `admin.settings.${operation}_duration_ms`,
    performance.now() - startedAt,
    { outcome },
  );
}

export async function GET() {
  const startedAt = performance.now();

  try {
    const admin = await getRequestAdmin();
    if (!admin || admin.role !== "admin") {
      recordSettingsMetric("reads", "denied", startedAt);
      return jsonResponse({ error: "Administrator access is required." }, admin ? 403 : 401);
    }

    const settings = await getStoredSiteSettings();
    recordSettingsMetric("reads", "success", startedAt);
    return jsonResponse({ settings });
  } catch {
    console.error("Admin settings could not be loaded from MongoDB.");
    recordSettingsMetric("reads", "error", startedAt);
    return jsonResponse(
      { error: "Site settings could not be loaded. Please try again later." },
      503,
    );
  }
}

export async function PUT(request) {
  const startedAt = performance.now();

  if (!isSameOriginRequest(request)) {
    recordSettingsMetric("writes", "denied", startedAt);
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  try {
    // Strict verification: a revoked session or demoted role cannot save site
    // content, even from a cached read-path session.
    const admin = await getRequestAdminVerified();
    if (!admin || admin.role !== "admin") {
      recordSettingsMetric("writes", "denied", startedAt);
      return jsonResponse({ error: "Administrator access is required." }, admin ? 403 : 401);
    }

    const bodyText = await request.text();
    if (new TextEncoder().encode(bodyText).byteLength > 512_000) {
      recordSettingsMetric("writes", "denied", startedAt);
      return jsonResponse({ error: "The settings request is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      recordSettingsMetric("writes", "denied", startedAt);
      return jsonResponse({ error: "A valid JSON request body is required." }, 400);
    }

    // Partial payloads are merged over what is currently stored, so a client
    // that only sends one section cannot reset the rest of the document.
    const currentSettings = await getStoredSiteSettings();
    const validation = validateSiteSettings(body?.settings, currentSettings);
    if (!validation.settings) {
      recordSettingsMetric("writes", "denied", startedAt);
      return jsonResponse({ error: validation.error }, 400);
    }

    const updatedAt = new Date();
    await (await getMongoDb())
      .collection("site_settings")
      .updateOne(
        { _id: "site" },
        {
          $set: {
            settings: validation.settings,
            updatedAt,
            updatedBy: admin.email,
          },
        },
        { upsert: true },
      );

    revalidatePath("/", "layout");
    recordSettingsMetric("writes", "success", startedAt);
    return jsonResponse({
      settings: validation.settings,
      updatedAt: updatedAt.toISOString(),
      updatedBy: admin.email,
    });
  } catch {
    console.error("Admin site settings could not be saved to MongoDB.");
    recordSettingsMetric("writes", "error", startedAt);
    return jsonResponse(
      { error: "Site settings could not be saved. Please try again later." },
      503,
    );
  }
}

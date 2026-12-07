import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import {
  canDeleteMediaAsset,
  deleteMediaAssetRecord,
  findMediaAsset,
  listMediaAssets,
  saveMediaAsset,
  validateMediaInput,
} from "@/lib/admin/media";
import { getRequestAdmin, getRequestAdminVerified, isSameOriginRequest } from "@/lib/admin/request";
import {
  destroyCloudinaryAsset,
  getCloudinaryConfigurationIssue,
} from "@/lib/cloudinary/config";

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function recordMediaMetric(operation, outcome) {
  metric("admin.media.operations", 1, { operation, outcome });
}

async function getAuthorizedAdmin({ verified = false } = {}) {
  const admin = verified ? await getRequestAdminVerified() : await getRequestAdmin();
  if (!admin) return { problem: jsonResponse({ error: "Please sign in to continue." }, 401) };
  if (admin.role !== "admin" && admin.role !== "editor") {
    return { problem: jsonResponse({ error: "Dashboard access is required." }, 403) };
  }
  return { admin };
}

export async function GET(request) {
  const { admin, problem } = await getAuthorizedAdmin();
  if (problem) {
    recordMediaMetric("list", "denied");
    return problem;
  }

  const issue = getCloudinaryConfigurationIssue();

  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") ?? "").slice(0, 80);
    const limit = Number(searchParams.get("limit") ?? 60);

    if (!Number.isFinite(limit) || limit < 1 || limit > 200) {
      recordMediaMetric("list", "denied");
      return jsonResponse({ error: "The requested page size is invalid." }, 400);
    }

    const assets = issue
      ? { assets: [], hasMore: false, nextCursor: null }
      : await listMediaAssets({ limit, query, cursor: searchParams.get("cursor") });
    recordMediaMetric("list", "success");
    return jsonResponse({ ...assets, configured: !issue, issue });
  } catch {
    console.error("Media library could not be loaded from MongoDB.");
    recordMediaMetric("list", "error");
    return jsonResponse(
      { error: "The media library could not be loaded. Please try again later." },
      503,
    );
  }
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    recordMediaMetric("writes", "denied");
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  const { admin, problem } = await getAuthorizedAdmin({ verified: true });
  if (problem) {
    recordMediaMetric("writes", "denied");
    return problem;
  }

  const issue = getCloudinaryConfigurationIssue();
  if (issue) {
    recordMediaMetric("writes", "denied");
    return jsonResponse({ error: issue }, 503);
  }

  try {
    const bodyText = await request.text();
    if (bodyText.length > 8_000) {
      recordMediaMetric("writes", "denied");
      return jsonResponse({ error: "The media request is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      recordMediaMetric("writes", "denied");
      return jsonResponse({ error: "A valid JSON request body is required." }, 400);
    }

    const validation = validateMediaInput(body?.asset);
    if (!validation.asset) {
      recordMediaMetric("writes", "denied");
      return jsonResponse({ error: validation.error }, 400);
    }

    const asset = await saveMediaAsset(validation.asset, admin);
    recordMediaMetric("writes", "success");
    return jsonResponse({ asset }, 201);
  } catch {
    console.error("Media asset could not be saved to MongoDB.");
    recordMediaMetric("writes", "error");
    return jsonResponse(
      { error: "The image could not be added to the library. Please try again." },
      503,
    );
  }
}

export async function DELETE(request) {
  if (!isSameOriginRequest(request)) {
    recordMediaMetric("deletes", "denied");
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  const { admin, problem } = await getAuthorizedAdmin({ verified: true });
  if (problem) {
    recordMediaMetric("deletes", "denied");
    return problem;
  }

  try {
    const bodyText = await request.text();
    if (bodyText.length > 4_000) {
      recordMediaMetric("deletes", "denied");
      return jsonResponse({ error: "The delete request is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      recordMediaMetric("deletes", "denied");
      return jsonResponse({ error: "A valid JSON request body is required." }, 400);
    }

    const asset = await findMediaAsset(body?.id);
    if (!asset) {
      recordMediaMetric("deletes", "denied");
      return jsonResponse({ error: "That image was not found." }, 404);
    }

    if (!canDeleteMediaAsset(admin, asset)) {
      recordMediaMetric("deletes", "denied");
      return jsonResponse(
        { error: "Only the uploader or an administrator can delete this image." },
        403,
      );
    }

    // CDN cleanup is best effort: a Cloudinary problem must not hide the
    // library entry from the dashboard.
    const cdnResult = getCloudinaryConfigurationIssue()
      ? { ok: false, error: "Cloudinary is not configured." }
      : await destroyCloudinaryAsset(asset.publicId);

    await deleteMediaAssetRecord(asset.id);
    recordMediaMetric("deletes", "success");

    return jsonResponse({
      ok: true,
      cdnRemoved: cdnResult.ok,
      warning: cdnResult.ok ? null : cdnResult.error,
    });
  } catch {
    console.error("Media asset could not be deleted.");
    recordMediaMetric("deletes", "error");
    return jsonResponse(
      { error: "The image could not be deleted. Please try again later." },
      503,
    );
  }
}

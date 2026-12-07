import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import { getRequestAdmin, getRequestAdminVerified, isSameOriginRequest } from "@/lib/admin/request";
import {
  assignUserRole,
  bumpSessionVersion,
  listUsers,
} from "@/lib/users/mongodb";
import { invalidateCachedSessionsForUser } from "@/lib/firebase/admin";

const userListLimit = 50;
const allowedRoles = new Set(["user", "editor", "admin"]);

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function recordUsersMetric(operation, outcome, startedAt) {
  metric(`admin.users.${operation}`, 1, { outcome });
  metric(
    `admin.users.${operation}_duration_ms`,
    performance.now() - startedAt,
    { outcome },
  );
}

export async function GET(request) {
  const startedAt = performance.now();
  try {
    const admin = await getRequestAdmin();
    if (!admin) {
      recordUsersMetric("list", "denied", startedAt);
      return jsonResponse({ error: "Please sign in to continue." }, 401);
    }
    if (admin.role !== "admin") {
      recordUsersMetric("list", "denied", startedAt);
      return jsonResponse({ error: "Administrator access is required." }, 403);
    }

    const cursor = new URL(request.url).searchParams.get("cursor") ?? null;

    const result = await listUsers(userListLimit, cursor);
    recordUsersMetric("list", "success", startedAt);
    return jsonResponse(result);
  } catch {
    console.error("User accounts could not be loaded from MongoDB.");
    recordUsersMetric("list", "error", startedAt);
    return jsonResponse(
      { error: "User accounts could not be loaded. Please try again later." },
      503,
    );
  }
}

export async function PATCH(request) {
  const startedAt = performance.now();
  if (!isSameOriginRequest(request)) {
    recordUsersMetric("role_updates", "denied", startedAt);
    return jsonResponse({ error: "Please reload the page and try again." }, 403);
  }

  try {
    // Role changes are the most sensitive write in the app: verify strictly.
    const admin = await getRequestAdminVerified();
    if (!admin) {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: "Please sign in to continue." }, 401);
    }
    if (admin.role !== "admin") {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: "Administrator access is required." }, 403);
    }

    const bodyText = await request.text();
    if (bodyText.length > 4_000) {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: "The update request is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: "Please try updating the role again." }, 400);
    }

    if (
      typeof body?.firebaseUid !== "string" ||
      !body.firebaseUid.trim() ||
      body.firebaseUid.length > 128 ||
      !allowedRoles.has(body.role)
    ) {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: "Choose a valid user and role." }, 400);
    }

    if (body.firebaseUid === admin.uid && body.role !== "admin") {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse(
        { error: "Ask another administrator to change your own role." },
        409,
      );
    }

    const result = await assignUserRole(body.firebaseUid, body.role);
    if (result.error) {
      recordUsersMetric("role_updates", "denied", startedAt);
      return jsonResponse({ error: result.error }, result.status);
    }

    // Bump the target user's sessionVersion and invalidate any cached admin
    // sessions so the role change takes effect immediately (within one cache
    // TTL window) instead of waiting for Firebase revocation propagation.
    await bumpSessionVersion(body.firebaseUid);
    invalidateCachedSessionsForUser(body.firebaseUid);

    recordUsersMetric("role_updates", "success", startedAt);
    return jsonResponse({ user: result.user });
  } catch {
    console.error("User role could not be updated in MongoDB.");
    recordUsersMetric("role_updates", "error", startedAt);
    return jsonResponse(
      { error: "The user role could not be updated. Please try again later." },
      503,
    );
  }
}

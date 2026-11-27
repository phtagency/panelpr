import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_MS,
  bindAuthorizedAdmin,
  getAdminAuthConfigurationIssue,
  getFirebaseAdminAuth,
  isInvalidFirebaseCredentialError,
} from "@/lib/firebase/admin";
import { isSameOriginRequest } from "@/lib/admin/request";

const sessionDurationSeconds = ADMIN_SESSION_DURATION_MS / 1000;

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function recordSessionOutcome(outcome, startedAt) {
  metric("admin.auth.session_attempts", 1, {
    outcome,
    provider: "google",
  });
  metric(
    "admin.auth.session_creation_duration_ms",
    performance.now() - startedAt,
    { outcome, provider: "google" },
  );
}

export async function POST(request) {
  const startedAt = performance.now();

  if (!isSameOriginRequest(request)) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  if (getAdminAuthConfigurationIssue()) {
    recordSessionOutcome("error", startedAt);
    return jsonResponse(
      { error: "Admin authentication is not configured on this deployment." },
      503,
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse({ error: "A valid JSON request body is required." }, 400);
  }

  if (
    typeof body?.idToken !== "string" ||
    body.idToken.length === 0 ||
    body.idToken.length > 10_000
  ) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse({ error: "A valid Google sign-in token is required." }, 400);
  }

  let identity;
  try {
    identity = await getFirebaseAdminAuth().verifyIdToken(body.idToken, true);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) {
      recordSessionOutcome("denied", startedAt);
      return jsonResponse(
        { error: "Google sign-in expired. Please try again." },
        401,
      );
    }

    recordSessionOutcome("error", startedAt);
    console.error("Firebase ID token verification failed.");
    return jsonResponse(
      { error: "Admin authentication could not be verified." },
      500,
    );
  }

  const authTime = identity.auth_time;
  const ageInSeconds = Math.floor(Date.now() / 1000) - authTime;
  if (!Number.isFinite(authTime) || ageInSeconds < 0 || ageInSeconds > 5 * 60) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      { error: "Please complete Google sign-in again to continue." },
      401,
    );
  }

  let isAdmin;
  try {
    isAdmin = await bindAuthorizedAdmin(identity);
  } catch {
    recordSessionOutcome("error", startedAt);
    console.error("MongoDB administrator authorization failed.");
    return jsonResponse(
      { error: "Admin access could not be checked. Please try again later." },
      503,
    );
  }

  if (!isAdmin) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      { error: "This Google account is not an active dashboard administrator." },
      403,
    );
  }

  let sessionCookie;
  try {
    sessionCookie = await getFirebaseAdminAuth().createSessionCookie(
      body.idToken,
      { expiresIn: ADMIN_SESSION_DURATION_MS },
    );
  } catch {
    recordSessionOutcome("error", startedAt);
    console.error("Firebase admin session cookie creation failed.");
    return jsonResponse(
      { error: "An admin session could not be created." },
      500,
    );
  }

  const response = jsonResponse({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionDurationSeconds,
  });

  recordSessionOutcome("success", startedAt);
  return response;
}

export async function DELETE(request) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  const response = jsonResponse({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  return response;
}

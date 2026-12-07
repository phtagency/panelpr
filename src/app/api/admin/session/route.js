import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_MS,
  bindAuthorizedAdmin,
  getAdminAuthConfigurationIssue,
  getFirebaseAdminAuth,
  invalidateCachedSession,
  isGoogleIdentity,
  isInvalidFirebaseCredentialError,
} from "@/lib/firebase/admin";
import { getRequestAdmin, isSameOriginRequest } from "@/lib/admin/request";
import {
  checkEmailRateLimit,
  checkIpRateLimit,
  getRateLimitHeaders,
  normalizeClientIp,
} from "@/lib/admin/rate-limit";
import {
  getUserByFirebaseUid,
  registerGoogleUser,
} from "@/lib/users/mongodb";

const sessionDurationSeconds = ADMIN_SESSION_DURATION_MS / 1000;

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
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

  // Per-IP rate limit check (before any expensive work). This consumes only the
  // IP bucket — the per-account bucket is checked once a verified email exists.
  const clientIp = normalizeClientIp(
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip"),
  );
  const ipLimit = await checkIpRateLimit(clientIp);
  if (!ipLimit.allowed) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      { error: "Too many sign-in attempts. Please try again later." },
      429,
      getRateLimitHeaders(ipLimit),
    );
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
    // getFirebaseAdminAuth() is async — it must be awaited before use.
    const auth = await getFirebaseAdminAuth();
    identity = await auth.verifyIdToken(body.idToken, true);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) {
      recordSessionOutcome("denied", startedAt);
      return jsonResponse(
        { error: "Google sign-in expired. Please try again." },
        401,
      );
    }

    recordSessionOutcome("error", startedAt);
    console.error("Firebase ID token verification failed.", {
      name: error instanceof Error ? error.name : typeof error,
      code:
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined,
    });
    return jsonResponse(
      { error: "Admin authentication could not be verified." },
      500,
    );
  }

  const authTime = identity.auth_time;
  const ageInSeconds = Math.floor(Date.now() / 1000) - authTime;
  if (
    !isGoogleIdentity(identity) ||
    !Number.isFinite(authTime) ||
    ageInSeconds < 0 ||
    ageInSeconds > 5 * 60
  ) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      { error: "Please sign in with a verified Google account and try again." },
      401,
    );
  }

  // Per-account rate limit check (after we have the verified email). This only
  // touches the account's own bucket, so one abusive account cannot lock
  // everybody else out.
  const emailLimit = await checkEmailRateLimit(identity.email);
  if (!emailLimit.allowed) {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      { error: "Too many sign-in attempts for this account. Please try again later." },
      429,
      getRateLimitHeaders(emailLimit),
    );
  }

  let user;
  const profileStartedAt = performance.now();
  try {
    const existingUser = await getUserByFirebaseUid(identity.uid);
    const shouldCheckLegacyAdmin =
      !existingUser ||
      (!existingUser.roleAssignedAt && existingUser.role === "user");
    const legacyAdmin =
      shouldCheckLegacyAdmin && (await bindAuthorizedAdmin(identity));

    user = await registerGoogleUser(identity, { legacyAdmin });
  } catch {
    recordSessionOutcome("error", startedAt);
    metric("users.google_profiles_upserted", 1, {
      outcome: "error",
      provider: "google",
    });
    metric(
      "users.google_profile_upsert_duration_ms",
      performance.now() - profileStartedAt,
      { outcome: "error", provider: "google" },
    );
    console.error("Google user profile could not be saved or authorized.");
    return jsonResponse(
      { error: "Your account could not be saved. Please try again later." },
      503,
    );
  }

  metric("users.google_profiles_upserted", 1, {
    outcome: "success",
    provider: "google",
  });
  metric(
    "users.google_profile_upsert_duration_ms",
    performance.now() - profileStartedAt,
    { outcome: "success", provider: "google" },
  );

  if (user.role !== "admin" && user.role !== "editor") {
    recordSessionOutcome("denied", startedAt);
    return jsonResponse(
      {
        error:
          "Your account is registered, but dashboard access has not been granted yet.",
        code: "ROLE_REQUIRED",
      },
      403,
    );
  }

  let sessionCookie;
  try {
    const auth = await getFirebaseAdminAuth();
    sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: ADMIN_SESSION_DURATION_MS,
    });
  } catch {
    recordSessionOutcome("error", startedAt);
    console.error("Firebase admin session cookie creation failed.");
    return jsonResponse(
      { error: "An admin session could not be created." },
      500,
    );
  }

  const response = jsonResponse({ ok: true, user });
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

export async function GET() {
  try {
    const user = await getRequestAdmin();
    if (!user) {
      return jsonResponse(
        { error: "Please sign in to access the dashboard." },
        401,
      );
    }
    return jsonResponse({ user });
  } catch {
    console.error("Admin session could not be loaded.");
    return jsonResponse(
      { error: "Your dashboard session could not be checked." },
      503,
    );
  }
}

export async function DELETE(request) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  // Drop the in-memory authorization entry for this exact cookie so a signed-out
  // browser cannot keep using it through the fast read path.
  const cookies = request.cookies;
  invalidateCachedSession(cookies.get(ADMIN_SESSION_COOKIE)?.value);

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

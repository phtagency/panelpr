import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import {
  getAdminAuthConfigurationIssue,
  getFirebaseAdminAuth,
  isGoogleIdentity,
  isInvalidFirebaseCredentialError,
} from "@/lib/firebase/admin";
import { isSameOriginRequest } from "@/lib/admin/request";
import { registerGoogleUser } from "@/lib/users/mongodb";

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function recordRegistration(outcome, startedAt) {
  metric("users.google_registrations", 1, { outcome, provider: "google" });
  metric(
    "users.google_registration_duration_ms",
    performance.now() - startedAt,
    { outcome, provider: "google" },
  );
}

export async function POST(request) {
  const startedAt = performance.now();

  if (!isSameOriginRequest(request)) {
    recordRegistration("denied", startedAt);
    return jsonResponse({ error: "Please reload the page and try again." }, 403);
  }

  if (getAdminAuthConfigurationIssue()) {
    recordRegistration("error", startedAt);
    return jsonResponse(
      { error: "Sign-up is temporarily unavailable. Please try again later." },
      503,
    );
  }

  let body;
  try {
    const bodyText = await request.text();
    if (bodyText.length > 16_000) {
      recordRegistration("denied", startedAt);
      return jsonResponse({ error: "The sign-up request is too large." }, 413);
    }
    body = JSON.parse(bodyText);
  } catch {
    recordRegistration("denied", startedAt);
    return jsonResponse({ error: "Please try signing in again." }, 400);
  }

  if (
    typeof body?.idToken !== "string" ||
    body.idToken.length === 0 ||
    body.idToken.length > 10_000
  ) {
    recordRegistration("denied", startedAt);
    return jsonResponse({ error: "Please use Google to sign in." }, 400);
  }

  let identity;
  try {
    identity = await getFirebaseAdminAuth().verifyIdToken(body.idToken, true);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) {
      recordRegistration("denied", startedAt);
      return jsonResponse(
        { error: "Your Google sign-in expired. Please try again." },
        401,
      );
    }

    console.error("Google registration token verification failed.", error);
    recordRegistration("error", startedAt);
    return jsonResponse(
      { error: "We couldn't verify your sign-in. Please try again later." },
      503,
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
    recordRegistration("denied", startedAt);
    return jsonResponse(
      { error: "Please complete Google sign-in again to register." },
      401,
    );
  }

  try {
    await registerGoogleUser(identity);
  } catch (error) {
    console.error("Google user profile could not be saved.", error);
    recordRegistration("error", startedAt);
    return jsonResponse(
      { error: "We couldn't save your account. Please try again later." },
      503,
    );
  }

  recordRegistration("success", startedAt);
  return jsonResponse({ ok: true });
}

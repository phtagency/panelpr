import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { bindAdminIdentity } from "@/lib/admin/mongodb";
import { getUserByFirebaseUid } from "@/lib/users/mongodb";
import { isGoogleIdentity } from "@/lib/firebase/identity";

export { isGoogleIdentity };

export const ADMIN_SESSION_COOKIE = "__panelpr_admin_session";
export const ADMIN_SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

// In-memory authorization cache (per server instance).
//
// Two tiers:
//   1. Firebase identity — the result of verifySessionCookie, kept for
//      IDENTITY_CACHE_TTL_MS and bounded by the 5-day session cookie itself.
//   2. Authorization — the MongoDB user document (role + sessionVersion) is
//      re-read every SESSION_CACHE_TTL_MS, so a role change, a force revocation
//      or a deleted user takes effect within 15s on every instance instead of
//      the 60s the previous single-tier cache allowed.
//
// Write paths use verifyAdminSessionCookie(), which always re-verifies with
// Firebase (checkRevoked = true) and refreshes both tiers.
const IDENTITY_CACHE_TTL_MS = 10 * 60_000;
const SESSION_CACHE_TTL_MS = 15_000;

const identityCache = new Map(); // cookie -> { identity, expiry }
const sessionCache = new Map(); // cookie -> { user, sessionVersion, expiry }
const cookiesByUser = new Map(); // firebaseUid -> Set<cookie>

function readEntry(map, key) {
  const entry = map.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    map.delete(key);
    return null;
  }
  return entry;
}

function pruneExpiredEntries(map) {
  const now = Date.now();
  for (const [key, entry] of map) {
    if (now > entry.expiry) map.delete(key);
  }
}

function dropCookie(sessionCookie) {
  const session = sessionCache.get(sessionCookie);
  sessionCache.delete(sessionCookie);
  identityCache.delete(sessionCookie);

  const uid = session?.user?.uid;
  if (!uid) return;
  const cookies = cookiesByUser.get(uid);
  if (!cookies) return;
  cookies.delete(sessionCookie);
  if (cookies.size === 0) cookiesByUser.delete(uid);
}

function storeIdentity(sessionCookie, identity) {
  identityCache.set(sessionCookie, {
    identity,
    expiry: Date.now() + IDENTITY_CACHE_TTL_MS,
  });
}

function storeSession(sessionCookie, session) {
  if (sessionCache.size > 2_000) pruneExpiredEntries(sessionCache);
  sessionCache.set(sessionCookie, {
    ...session,
    expiry: Date.now() + SESSION_CACHE_TTL_MS,
  });

  let cookies = cookiesByUser.get(session.user.uid);
  if (!cookies) {
    cookies = new Set();
    cookiesByUser.set(session.user.uid, cookies);
  }
  cookies.add(sessionCookie);
}

/** Drops every cached session belonging to one Firebase user. */
export function invalidateCachedSessionsForUser(firebaseUid) {
  const cookies = cookiesByUser.get(firebaseUid);
  if (!cookies) return;
  for (const sessionCookie of cookies) {
    sessionCache.delete(sessionCookie);
    identityCache.delete(sessionCookie);
  }
  cookiesByUser.delete(firebaseUid);
}

/** Drops the cached state for a single cookie (used on sign-out). */
export function invalidateCachedSession(sessionCookie) {
  if (sessionCookie) dropCookie(sessionCookie);
}

export function clearAdminSessionCache() {
  identityCache.clear();
  sessionCache.clear();
  cookiesByUser.clear();
}

function toSessionUser(user) {
  return {
    uid: user.uid,
    email: user.email,
    name: user.name,
    photoUrl: user.photoUrl,
    role: user.role,
  };
}

/**
 * Re-reads the MongoDB user document (the live authorization source) and
 * confirms the Firebase identity still matches it.
 */
async function authorizeIdentity(identity) {
  const user = await getUserByFirebaseUid(identity.uid);
  if (
    !isGoogleIdentity(identity) ||
    !user ||
    user.email?.toLowerCase() !== identity.email.toLowerCase() ||
    (user.role !== "admin" && user.role !== "editor")
  ) {
    return null;
  }
  return { user, sessionVersion: user.sessionVersion ?? null };
}

// Load Firebase Admin Auth only when a session needs to be verified.
let authFn;
let firebaseApp;

async function loadFirebaseAuth() {
  if (!authFn) {
    const { getAuth: getAuthFn } = await import("firebase-admin/auth");
    authFn = getAuthFn;
  }
  return authFn;
}

export async function getFirebaseAdminAuth() {
  const getAuthFn = await loadFirebaseAuth();
  if (!firebaseApp) {
    firebaseApp =
      getApps().find((app) => app.name === "[DEFAULT]") ??
      initializeApp({ credential: cert(getServiceAccount()) });
  }
  return getAuthFn(firebaseApp);
}

const invalidCredentialCodes = new Set([
  "auth/argument-error",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/invalid-id-token",
  "auth/invalid-session-cookie",
  "auth/session-cookie-expired",
  "auth/session-cookie-revoked",
  "auth/user-disabled",
  "auth/user-not-found",
]);

function getServiceAccount() {
  const encodedCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!encodedCredentials) return null;

  try {
    const credentials = JSON.parse(encodedCredentials);
    if (
      typeof credentials !== "object" ||
      credentials === null ||
      typeof credentials.project_id !== "string" ||
      typeof credentials.client_email !== "string" ||
      typeof credentials.private_key !== "string"
    ) {
      return null;
    }

    return {
      projectId: credentials.project_id,
      clientEmail: credentials.client_email,
      privateKey: credentials.private_key.replace(/\\n/g, "\n"),
    };
  } catch {
    return null;
  }
}

export function getAdminAuthConfigurationIssue() {
  const missing = [
    ["NEXT_PUBLIC_FIREBASE_API_KEY", process.env.NEXT_PUBLIC_FIREBASE_API_KEY],
    [
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    ],
    [
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    ],
    ["NEXT_PUBLIC_FIREBASE_APP_ID", process.env.NEXT_PUBLIC_FIREBASE_APP_ID],
    ["FIREBASE_SERVICE_ACCOUNT_JSON", process.env.FIREBASE_SERVICE_ACCOUNT_JSON],
    ["MONGODB_URI", process.env.MONGODB_URI],
    [
      "MONGODB_DATABASE_NAME",
      process.env.MONGODB_DATABASE_NAME || process.env.MONGODB_DB,
    ],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    return `Add these environment variables to enable admin sign-in: ${missing.join(", ")}.`;
  }

  const serviceAccount = getServiceAccount();
  if (!serviceAccount) {
    return "FIREBASE_SERVICE_ACCOUNT_JSON must be valid service-account JSON containing project_id, client_email, and private_key.";
  }

  if (serviceAccount.projectId !== process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    return "The Firebase Admin service account and Web app must use the same project.";
  }

  return null;
}

export async function bindAuthorizedAdmin(identity) {
  if (!isGoogleIdentity(identity)) return false;
  return bindAdminIdentity(identity);
}

export function isInvalidFirebaseCredentialError(error) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    invalidCredentialCodes.has(error.code)
  );
}

/**
 * Strict session verification.
 *
 * Always calls Firebase with `checkRevoked = true` and re-reads the MongoDB user
 * document. Used by every mutating route, so a revoked session or a demoted
 * role cannot write. Also refreshes both cache tiers.
 */
export async function verifyAdminSessionCookie(sessionCookie) {
  if (!sessionCookie) return null;

  let identity;
  try {
    const auth = await getFirebaseAdminAuth();
    identity = await auth.verifySessionCookie(sessionCookie, true);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) {
      invalidateCachedSession(sessionCookie);
      return null;
    }
    throw error;
  }

  const session = await authorizeIdentity(identity);
  if (!session) {
    invalidateCachedSession(sessionCookie);
    return null;
  }

  storeIdentity(sessionCookie, identity);
  storeSession(sessionCookie, session);
  return toSessionUser(session.user);
}

/**
 * Fast session verification for read paths (page renders, GET API calls).
 *
 * Tier 1 (Firebase identity) is reused for up to IDENTITY_CACHE_TTL_MS. The
 * MongoDB user document — the live authorization source — is re-read whenever
 * the 15s authorization entry expires, so role changes and forces revocations
 * land quickly on every instance without a Firebase round-trip per request.
 *
 * Revocation is therefore bounded by SESSION_CACHE_TTL_MS (15s) on reads and is
 * immediate on writes.
 */
export async function verifyAdminSessionCookieFast(sessionCookie) {
  if (!sessionCookie) return null;

  const cached = readEntry(sessionCache, sessionCookie);
  if (cached) return toSessionUser(cached.user);

  let identity = readEntry(identityCache, sessionCookie)?.identity ?? null;

  if (!identity) {
    try {
      const auth = await getFirebaseAdminAuth();
      identity = await auth.verifySessionCookie(sessionCookie, false);
    } catch (error) {
      if (isInvalidFirebaseCredentialError(error)) {
        invalidateCachedSession(sessionCookie);
        return null;
      }
      throw error;
    }
    storeIdentity(sessionCookie, identity);
  }

  const session = await authorizeIdentity(identity);
  if (!session) {
    invalidateCachedSession(sessionCookie);
    return null;
  }

  storeSession(sessionCookie, session);
  return toSessionUser(session.user);
}

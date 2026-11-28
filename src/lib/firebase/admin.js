import "server-only";
import { cert, initializeApp } from "firebase-admin/app";
import { bindAdminIdentity } from "@/lib/admin/mongodb";
import {
  getUserByFirebaseUid,
  getUserSessionVersion,
} from "@/lib/users/mongodb";
import { isGoogleIdentity } from "@/lib/firebase/identity";

export { isGoogleIdentity };

export const ADMIN_SESSION_COOKIE = "__panelpr_admin_session";
export const ADMIN_SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

// In-memory revocation cache (per server instance).
// Maps a session cookie to the verified user plus the sessionVersion that was
// current at cache time. Read paths (page renders, GET API calls) trust the
// cache for up to REVOCATION_CACHE_TTL_MS, avoiding both the Firebase
// verifySessionCookie round-trip and the MongoDB user lookup. Write paths and
// force-revocation bypass or invalidate the cache.
// TTL: 60 seconds — a revoked session can remain usable on read paths for at
// most this long. Write paths always re-verify with Firebase.
const REVOCATION_CACHE_TTL_MS = 60_000;

const sessionCacheByCookie = new Map();
const sessionCacheByUser = new Map();

function pruneExpiredCacheEntries() {
  const now = Date.now();
  for (const [cookie, entry] of sessionCacheByCookie) {
    if (now > entry.expiry) {
      sessionCacheByCookie.delete(cookie);
      const userCookies = sessionCacheByUser.get(entry.user.uid);
      if (userCookies) {
        userCookies.delete(cookie);
        if (userCookies.size === 0) {
          sessionCacheByUser.delete(entry.user.uid);
        }
      }
    }
  }
}

function getCachedSession(cookie) {
  pruneExpiredCacheEntries();
  return sessionCacheByCookie.get(cookie);
}

function setCachedSession(cookie, user, sessionVersion) {
  const expiry = Date.now() + REVOCATION_CACHE_TTL_MS;
  const entry = { user, sessionVersion, expiry };
  sessionCacheByCookie.set(cookie, entry);
  let userCookies = sessionCacheByUser.get(user.uid);
  if (!userCookies) {
    userCookies = new Set();
    sessionCacheByUser.set(user.uid, userCookies);
  }
  userCookies.add(cookie);
}

function invalidateCachedSessionsForUser(firebaseUid) {
  const userCookies = sessionCacheByUser.get(firebaseUid);
  if (!userCookies) return;
  for (const cookie of userCookies) {
    sessionCacheByCookie.delete(cookie);
  }
  sessionCacheByUser.delete(firebaseUid);
}

export function clearAdminSessionCache() {
  sessionCacheByCookie.clear();
  sessionCacheByUser.clear();
}

// Lazy-load firebase-admin/auth to avoid ESM/CJS compatibility issues
let authFn;
let firebaseApp;

async function loadFirebaseAuth() {
  if (!authFn) {
    // Pre-load jose (ESM) before firebase-admin/auth. jwks-rsa (a transitive
    // dependency of firebase-admin) synchronously require()s jose, which fails
    // with ERR_REQUIRE_ESM if jose hasn't been loaded as ESM first.
    await import("jose");
    const { getAuth: getAuthFn } = await import("firebase-admin/auth");
    authFn = getAuthFn;
  }
  return authFn;
}

export async function getFirebaseAdminAuth() {
  const getAuthFn = await loadFirebaseAuth();
  if (!firebaseApp) {
    firebaseApp = initializeApp({ credential: cert(getServiceAccount()) });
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

export async function isAuthorizedAdmin(identity) {
  if (!isGoogleIdentity(identity)) return false;
  const user = await getUserByFirebaseUid(identity.uid);
  return Boolean(
    user?.email?.toLowerCase() === identity.email.toLowerCase() &&
      (user.role === "admin" || user.role === "editor"),
  );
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

export async function verifyAdminSessionCookie(sessionCookie) {
  if (!sessionCookie) return null;

  let identity;
  try {
    const auth = await getFirebaseAdminAuth();
    identity = await auth.verifySessionCookie(sessionCookie, true);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) return null;
    throw error;
  }

  const user = await getUserByFirebaseUid(identity.uid);
  if (
    !isGoogleIdentity(identity) ||
    user?.email?.toLowerCase() !== identity.email.toLowerCase() ||
    (user.role !== "admin" && user.role !== "editor")
  ) {
    return null;
  }

  return {
    uid: identity.uid,
    email: user.email,
    name: user.name,
    photoUrl: user.photoUrl,
    role: user.role,
  };
}

/**
 * Fast session verification for read paths (page renders, GET API calls).
 *
 * Trusts the in-memory revocation cache for up to REVOCATION_CACHE_TTL_MS,
 * avoiding both the Firebase verifySessionCookie round-trip and the MongoDB
 * user lookup on cache hits. On a cache miss, verifies with Firebase
 * (checkRevoked=false — signature/expiry are still validated, revocation is
 * not) and looks the user up in MongoDB, then populates the cache.
 *
 * A revoked session can remain usable on read paths for at most one TTL
 * window (60s). Write paths should use verifyAdminSessionCookie() which always
 * re-verifies with Firebase (checkRevoked=true).
 */
export async function verifyAdminSessionCookieFast(sessionCookie) {
  if (!sessionCookie) return null;

  const cached = getCachedSession(sessionCookie);
  if (cached) {
    return { ...cached.user };
  }

  let identity;
  try {
    const auth = await getFirebaseAdminAuth();
    identity = await auth.verifySessionCookie(sessionCookie, false);
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) return null;
    throw error;
  }

  const user = await getUserByFirebaseUid(identity.uid);
  if (
    !isGoogleIdentity(identity) ||
    user?.email?.toLowerCase() !== identity.email.toLowerCase() ||
    (user.role !== "admin" && user.role !== "editor")
  ) {
    return null;
  }

  const sessionVersion = await getUserSessionVersion(identity.uid);
  setCachedSession(sessionCookie, user, sessionVersion);

  return {
    uid: identity.uid,
    email: user.email,
    name: user.name,
    photoUrl: user.photoUrl,
    role: user.role,
  };
}

export { invalidateCachedSessionsForUser };

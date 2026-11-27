import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export const ADMIN_SESSION_COOKIE = "__panelpr_admin_session";
export const ADMIN_SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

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
    ["ADMIN_EMAILS", process.env.ADMIN_EMAILS],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    return `Add these environment variables to enable admin sign-in: ${missing.join(", ")}.`;
  }

  if (!getServiceAccount()) {
    return "FIREBASE_SERVICE_ACCOUNT_JSON must be valid service-account JSON containing project_id, client_email, and private_key.";
  }

  if (getAdminEmails().length === 0) {
    return "ADMIN_EMAILS must contain at least one approved Google account email.";
  }

  return null;
}

export function getFirebaseAdminAuth() {
  const existingApps = getApps();
  const app =
    existingApps.length > 0
      ? existingApps[0]
      : initializeApp({ credential: cert(getServiceAccount()) });

  return getAuth(app);
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAuthorizedAdmin(identity) {
  const email =
    typeof identity.email === "string" ? identity.email.toLowerCase() : "";

  return (
    identity.email_verified === true &&
    identity.firebase?.sign_in_provider === "google.com" &&
    getAdminEmails().includes(email)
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
    identity = await getFirebaseAdminAuth().verifySessionCookie(
      sessionCookie,
      true,
    );
  } catch (error) {
    if (isInvalidFirebaseCredentialError(error)) return null;
    throw error;
  }

  if (!isAuthorizedAdmin(identity)) return null;

  return {
    uid: identity.uid,
    email: identity.email,
    name: identity.name ?? identity.email,
  };
}

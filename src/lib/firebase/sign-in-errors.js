// Firebase rejects sign-in for reasons that are deployment-specific (domain
// allow-listing, API-key restrictions, blocked pop-ups). Map those codes to
// actionable messages so production problems are diagnosable from the UI.
const messagesByCode = {
  "auth/unauthorized-domain":
    "This address is not authorised for Google sign-in. Add it to Firebase Console → Authentication → Settings → Authorized domains, then redeploy.",
  "auth/popup-blocked":
    "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.",
  "auth/popup-closed-by-user":
    "The Google sign-in window was closed before sign-in finished. Please try again.",
  "auth/cancelled-popup-request":
    "Another sign-in attempt is already open. Close it and try again.",
  "auth/operation-not-allowed":
    "Google sign-in is disabled for this Firebase project. Enable the Google provider in Firebase Console → Authentication → Sign-in method.",
  "auth/network-request-failed":
    "Google could not be reached. Check your connection and try again.",
  "auth/internal-error":
    "Google sign-in returned an internal error. Please try again.",
  "auth/too-many-requests":
    "Too many sign-in attempts. Wait a minute, then try again.",
  "auth/user-disabled": "This Google account has been disabled.",
  "auth/account-exists-with-different-credential":
    "This email already uses a different sign-in method. Contact the site administrator.",
};

const messagesByCodePrefix = [
  [
    "auth/api-key-not-valid",
    "The Firebase web API key is missing or invalid for this deployment. Check NEXT_PUBLIC_FIREBASE_API_KEY in Vercel and redeploy.",
  ],
  [
    "auth/invalid-api-key",
    "The Firebase web API key is missing or invalid for this deployment. Check NEXT_PUBLIC_FIREBASE_API_KEY in Vercel and redeploy.",
  ],
  [
    "auth/requests-from-referer",
    "This site's address is blocked by the HTTP-referrer restrictions on the Firebase API key. Add it in Google Cloud Console → APIs & Services → Credentials.",
  ],
  [
    "auth/requests-from-this-ip-address",
    "This network is blocked by the restrictions on the Firebase API key.",
  ],
];

export const genericSignInError =
  "We couldn't complete sign-in. Please try again or contact the site administrator.";

export const missingConfigSignInError =
  "The Firebase web configuration (NEXT_PUBLIC_FIREBASE_*) is missing from this deployment. Add the variables in Vercel and redeploy.";

/**
 * Returns a human-readable message plus the raw `auth/*` code (when present)
 * for a Firebase sign-in failure.
 */
export function describeSignInError(error) {
  if (
    error instanceof Error &&
    error.message.startsWith("Missing Firebase client configuration")
  ) {
    return { message: missingConfigSignInError, code: "" };
  }

  const code = typeof error?.code === "string" ? error.code : "";
  const prefixMatch = messagesByCodePrefix.find(([prefix]) =>
    code.startsWith(prefix),
  );

  return {
    message: messagesByCode[code] ?? prefixMatch?.[1] ?? genericSignInError,
    code,
  };
}

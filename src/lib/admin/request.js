import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionCookie,
  verifyAdminSessionCookieFast,
} from "@/lib/firebase/admin";
function firstHeaderValue(value) {
  if (!value) return null;
  const first = value.split(",")[0]?.trim();
  return first || null;
}

/**
 * CSRF guard for mutating admin routes: the browser `Origin` must match the
 * host this request actually arrived on.
 *
 * Behind a proxy (Vercel, a CDN, or a custom domain reverse-proxied to Vercel)
 * the `Host` header and `request.url` can disagree, and `x-forwarded-host` may
 * be rewritten or missing. Compare against every trusted host signal instead of
 * a single one, but never against the `Origin` itself — that would accept any
 * site. The cookie is also `SameSite=Lax`, so this is defence in depth.
 */
export function isSameOriginRequest(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  let originUrl;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  if (originUrl.protocol !== "https:" && originUrl.protocol !== "http:") {
    return false;
  }

  let requestUrl;
  try {
    requestUrl = new URL(request.url);
  } catch {
    return false;
  }

  const trustedHosts = [
    firstHeaderValue(request.headers.get("x-forwarded-host")),
    firstHeaderValue(request.headers.get("host")),
    requestUrl.host,
  ]
    .filter(Boolean)
    .map((host) => host.toLowerCase());

  return trustedHosts.includes(originUrl.host.toLowerCase());
}

/**
 * Reads and verifies the admin session once per request.
 *
 * React `cache()` keeps the layout and every page/API route in the same
 * render from repeating the Firebase + MongoDB round-trips. Uses the fast
 * verification path (in-memory revocation cache, checkRevoked=false) so read
 * paths avoid network round-trips on cache hits. Write paths that need the
 * strongest guarantees should call verifyAdminSessionCookie() directly.
 */
export const getRequestAdmin = cache(async () => {
  const cookieStore = await cookies();
  return verifyAdminSessionCookieFast(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
  );
});

/**
 * Strict variant for mutating routes: always re-verifies the Firebase session
 * cookie with `checkRevoked = true` and re-reads the MongoDB user document, so
 * a revoked session or a demoted role cannot write. Still cached per request,
 * so a route can call it from several places at the cost of one round-trip.
 */
export const getRequestAdminVerified = cache(async () => {
  const cookieStore = await cookies();
  return verifyAdminSessionCookie(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
});

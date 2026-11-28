import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionCookie,
  verifyAdminSessionCookieFast,
} from "@/lib/firebase/admin";

export function isSameOriginRequest(request) {
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  const requestHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProtocol = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();

  if (!origin || !requestHost) return false;

  try {
    const expectedOrigin = new URL(
      `${forwardedProtocol ?? requestUrl.protocol.slice(0, -1)}://${requestHost}`,
    ).origin;
    return new URL(origin).origin === expectedOrigin;
  } catch {
    return false;
  }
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

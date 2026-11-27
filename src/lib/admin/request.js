import "server-only";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionCookie,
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

export async function getRequestAdmin() {
  const cookieStore = await cookies();
  return verifyAdminSessionCookie(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
  );
}

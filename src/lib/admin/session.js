import "server-only";
import { cache } from "react";
import { metric } from "@vercel/functions";
import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAdminAuthConfigurationIssue,
  verifyAdminSessionCookie,
} from "@/lib/firebase/admin";

function recordAdminSessionCheck(outcome, startedAt) {
  metric("admin.auth.page_session_checks", 1, { outcome });
  metric("admin.auth.page_session_check_duration_ms", performance.now() - startedAt, {
    outcome,
  });
}

/**
 * Reads and verifies the admin session once per request.
 * React `cache()` keeps the layout and every page in the same render
 * from repeating the Firebase + MongoDB round-trips.
 */
export const getAdminSession = cache(async () => {
  const startedAt = performance.now();
  await connection();

  if (getAdminAuthConfigurationIssue()) {
    recordAdminSessionCheck("configuration_error", startedAt);
    return { user: null, configurationIssue: true };
  }

  try {
    const cookieStore = await cookies();
    const user = await verifyAdminSessionCookie(
      cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    );
    recordAdminSessionCheck(user ? "authenticated" : "unauthenticated", startedAt);
    return { user, configurationIssue: false };
  } catch (error) {
    console.error("Admin session verification failed.", {
      name: error instanceof Error ? error.name : typeof error,
      code:
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined,
    });
    recordAdminSessionCheck("configuration_error", startedAt);
    return { user: null, configurationIssue: true };
  }
});

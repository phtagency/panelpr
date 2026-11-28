import { metric } from "@vercel/functions";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import AdminPortal from "./AdminPortal";
import AuthProvider from "@/context/AuthProvider";
import {
  ADMIN_SESSION_COOKIE,
  getAdminAuthConfigurationIssue,
  verifyAdminSessionCookie,
} from "@/lib/firebase/admin";

export const metadata = {
  title: "Admin Dashboard | Panel PR",
  robots: { index: false, follow: false },
};

function recordAdminPageCheck(outcome, startedAt) {
  metric("admin.auth.page_session_checks", 1, { outcome });
  metric(
    "admin.auth.page_session_check_duration_ms",
    performance.now() - startedAt,
    { outcome },
  );
}

async function getAdminPageData() {
  const startedAt = performance.now();
  let configurationIssue = Boolean(getAdminAuthConfigurationIssue());
  let adminUser = null;

  if (!configurationIssue) {
    try {
      const cookieStore = await cookies();
      adminUser = await verifyAdminSessionCookie(
        cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
      );
    } catch {
      console.error("Admin session verification failed.");
      configurationIssue = true;
    }
  }

  recordAdminPageCheck(
    configurationIssue
      ? "configuration_error"
      : adminUser
        ? "authenticated"
        : "unauthenticated",
    startedAt,
  );

  return { adminUser, configurationIssue };
}

async function AdminContent() {
  const { adminUser, configurationIssue } = await getAdminPageData();

  return (
    <AuthProvider initialUser={adminUser}>
      <AdminPortal configurationIssue={configurationIssue} />
    </AuthProvider>
  );
}

function AdminLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-6">
      <p className="text-sm font-medium text-muted">Loading admin dashboard…</p>
    </main>
  );
}

async function MetadataConnection() {
  await connection();
  return null;
}

export default function AdminPage() {
  return (
    <>
      <Suspense fallback={<AdminLoading />}>
        <AdminContent />
      </Suspense>
      <Suspense fallback={null}>
        <MetadataConnection />
      </Suspense>
    </>
  );
}

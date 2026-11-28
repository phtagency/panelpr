import { metric } from "@vercel/functions";
import Image from "next/image";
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
    <main className="admin-shell relative grid min-h-screen place-items-center overflow-hidden bg-page px-6 text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/10 blur-3xl"
      />
      <div
        role="status"
        aria-live="polite"
        className="relative flex flex-col items-center gap-7 text-center"
      >
        <div className="relative grid h-28 w-28 place-items-center">
          <span className="absolute inset-0 rounded-full border border-brand/20" />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-transparent border-r-brand/40 border-t-brand animate-spin [animation-duration:2.4s]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-2 rounded-full border-2 border-transparent border-b-brand-light border-l-brand-light/40 animate-spin [animation-direction:reverse] [animation-duration:1.5s]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-4 rounded-full border border-brand/20 animate-pulse"
          />
          <Image
            src="/images/logo-icon.png"
            alt="Panel PR"
            width={56}
            height={56}
            priority
            className="relative z-10 rounded-2xl shadow-lg shadow-brand/20"
          />
        </div>
        <div>
          <p className="text-base font-semibold">Loading your dashboard</p>
          <p className="mt-1 text-sm text-muted">
            Getting your workspace ready…
          </p>
        </div>
      </div>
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

import { Suspense } from "react";
import { cookies } from "next/headers";
import AdminPortal from "./AdminPortal";
import {
  ADMIN_SESSION_COOKIE,
  getAdminAuthConfigurationIssue,
  verifyAdminSessionCookie,
} from "@/lib/firebase/admin";

export const metadata = {
  title: "Admin Dashboard | Panel PR",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  const configurationIssue = getAdminAuthConfigurationIssue();
  let adminUser = null;

  if (!configurationIssue) {
    const cookieStore = await cookies();
    adminUser = await verifyAdminSessionCookie(
      cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    );
  }

  return (
    <AdminPortal
      initialUser={adminUser}
      configurationIssue={configurationIssue}
    />
  );
}

function AdminLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-6">
      <p className="text-sm font-medium text-muted">Loading admin dashboard…</p>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminContent />
    </Suspense>
  );
}

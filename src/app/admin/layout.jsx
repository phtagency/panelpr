import { Suspense } from "react";
import AuthProvider from "@/context/AuthProvider";
import { getAdminSession } from "@/lib/admin/session";
import AdminBootScreen from "./AdminBootScreen";
import AdminShell from "./AdminShell";
import AdminSignIn from "./AdminSignIn";

export const metadata = {
  title: {
    default: "Dashboard | Panel PR",
    template: "%s | Panel PR Admin",
  },
  robots: { index: false, follow: false },
};

async function AdminGate({ children }) {
  const { user, configurationIssue } = await getAdminSession();

  if (!user) {
    return (
      <AuthProvider initialUser={null}>
        <AdminSignIn configurationIssue={configurationIssue} />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider initialUser={user}>
      <AdminShell user={user}>{children}</AdminShell>
    </AuthProvider>
  );
}

export default function AdminLayout({ children }) {
  return (
    <div className="admin-shell min-h-screen bg-page text-ink">
      <Suspense fallback={<AdminBootScreen />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}

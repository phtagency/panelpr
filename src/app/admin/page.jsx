import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { getOverviewMetrics } from "@/lib/admin/metrics";
import { getAdminSession } from "@/lib/admin/session";
import {
  DEFAULT_SITE_SETTINGS,
  getStoredSiteSettingsWithMeta,
} from "@/lib/admin/site-settings";
import { hasMongoConfiguration } from "@/lib/mongodb";
import Overview from "./Overview";

export const metadata = { title: "Overview" };

function OverviewFallback() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-64" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-32 w-full rounded-card" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    </div>
  );
}

async function DashboardOverview() {
  // Read the session first: it is the dynamic boundary, so nothing below can
  // run during the prerender pass.
  const { user } = await getAdminSession();
  if (!user) return null;

  const [metrics, site] = await Promise.all([
    getOverviewMetrics(user.role),
    hasMongoConfiguration()
      ? getStoredSiteSettingsWithMeta()
      : Promise.resolve({
          settings: DEFAULT_SITE_SETTINGS,
          updatedAt: null,
          updatedBy: null,
        }),
  ]);

  return (
    <Overview user={user} metrics={metrics} site={site} settings={site.settings} />
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <DashboardOverview />
    </Suspense>
  );
}

import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { getOverviewMetrics } from "@/lib/admin/metrics";
import { getAdminSession } from "@/lib/admin/session";
import {
  DEFAULT_SITE_SETTINGS,
  getStoredSiteSettingsWithMeta,
} from "@/lib/admin/site-settings";
import { getAdminAuthConfigurationIssue } from "@/lib/firebase/admin";
import { getCloudinaryConfigurationIssue } from "@/lib/cloudinary/config";
import { isDistributedRateLimitConfigured } from "@/lib/admin/rate-limit";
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

  // Operational health, so an administrator can see a misconfigured deployment
  // from the dashboard instead of discovering it from a failed sign-in.
  const authIssue = getAdminAuthConfigurationIssue();
  const cloudinaryIssue = getCloudinaryConfigurationIssue();
  const status = [
    {
      id: "auth",
      label: "Sign-in (Firebase)",
      ok: !authIssue,
      detail: authIssue ?? "Verified Google sign-in is active.",
    },
    {
      id: "database",
      label: "Database (MongoDB)",
      ok: hasMongoConfiguration(),
      detail: hasMongoConfiguration()
        ? "Connected to the content database."
        : "MONGODB_URI or MONGODB_DATABASE_NAME is missing.",
    },
    {
      id: "media",
      label: "Media (Cloudinary)",
      ok: !cloudinaryIssue,
      detail: cloudinaryIssue ?? "Uploads and delivery are enabled.",
    },
    {
      id: "ratelimit",
      label: "Sign-in rate limiting",
      ok: true,
      tone: isDistributedRateLimitConfigured() ? "success" : "neutral",
      detail: isDistributedRateLimitConfigured()
        ? "Counters are shared across every server instance."
        : "Per-instance counters. Add Upstash or Vercel KV credentials to share them.",
    },
  ];

  return (
    <Overview
      user={user}
      metrics={metrics}
      site={site}
      settings={site.settings}
      status={status}
    />
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <DashboardOverview />
    </Suspense>
  );
}

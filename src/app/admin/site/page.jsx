import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminSession } from "@/lib/admin/session";
import {
  DEFAULT_SITE_SETTINGS,
  getStoredSiteSettingsWithMeta,
} from "@/lib/admin/site-settings";
import { hasMongoConfiguration } from "@/lib/mongodb";
import SiteSettingsForm from "./SiteSettingsForm";

export const metadata = { title: "Site content" };

function SiteSettingsFallback() {
  return (
    <div className="max-w-4xl space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-52" />
      </div>
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-56 w-full rounded-card" />
      ))}
    </div>
  );
}

async function SiteSettingsData() {
  const { user } = await getAdminSession();
  if (!user) return null;

  if (user.role !== "admin") {
    return (
      <Card className="max-w-xl text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-warning/30 bg-warning-bg text-warning">
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-xl font-bold">Administrator access required</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Site content can only be changed by an administrator. Ask an admin if you
          need a change published.
        </p>
      </Card>
    );
  }

  const stored = hasMongoConfiguration()
    ? await getStoredSiteSettingsWithMeta()
    : { settings: DEFAULT_SITE_SETTINGS, updatedAt: null, updatedBy: null };

  return (
    <SiteSettingsForm
      initialSettings={stored.settings}
      updatedAt={stored.updatedAt}
      updatedBy={stored.updatedBy}
    />
  );
}

export default function SiteSettingsPage() {
  return (
    <Suspense fallback={<SiteSettingsFallback />}>
      <SiteSettingsData />
    </Suspense>
  );
}

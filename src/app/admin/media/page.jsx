import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { listMediaAssets } from "@/lib/admin/media";
import { getAdminSession } from "@/lib/admin/session";
import { getCloudinaryConfigurationIssue } from "@/lib/cloudinary/config";
import { hasMongoConfiguration } from "@/lib/mongodb";
import MediaLibrary from "./MediaLibrary";

export const metadata = { title: "Media" };

function MediaFallback() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-48" />
      </div>
      <Skeleton className="h-28 w-full rounded-card" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
          <Skeleton key={item} className="h-44 w-full rounded-card" />
        ))}
      </div>
    </div>
  );
}

async function MediaData() {
  const { user } = await getAdminSession();
  if (!user) return null;

  const issue = getCloudinaryConfigurationIssue();
  const page =
    issue || !hasMongoConfiguration()
      ? { assets: [], hasMore: false, nextCursor: null }
      : await listMediaAssets({ limit: 24 });

  return (
    <MediaLibrary
      initialAssets={page.assets}
      initialHasMore={page.hasMore}
      initialNextCursor={page.nextCursor}
      configured={!issue}
      issue={issue ?? ""}
    />
  );
}

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<MediaFallback />}>
      <MediaData />
    </Suspense>
  );
}

import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import {
  countAdminBlogPosts,
  listAdminBlogPostsPage,
} from "@/lib/admin/blog";
import { getAdminSession } from "@/lib/admin/session";
import { hasMongoConfiguration } from "@/lib/mongodb";
import BlogList from "./BlogList";

export const metadata = { title: "Blog posts" };

function BlogListFallback() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-48" />
      </div>
      <Skeleton className="h-11 w-full rounded-control" />
      <div className="space-y-2">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-20 w-full rounded-card" />
        ))}
      </div>
    </div>
  );
}

async function BlogData() {
  const { user } = await getAdminSession();
  if (!user) return null;

  if (!hasMongoConfiguration()) {
    return (
      <BlogList
        initialPosts={[]}
        counts={{ all: 0, draft: 0, published: 0 }}
        hasMore={false}
        nextCursor={null}
        role={user.role}
      />
    );
  }

  const [page, counts] = await Promise.all([
    listAdminBlogPostsPage(user.role, { limit: 20 }),
    countAdminBlogPosts(user.role),
  ]);

  return (
    <BlogList
      initialPosts={page.posts}
      counts={counts}
      hasMore={page.hasMore}
      nextCursor={page.nextCursor}
      role={user.role}
    />
  );
}

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<BlogListFallback />}>
      <BlogData />
    </Suspense>
  );
}

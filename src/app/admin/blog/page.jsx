import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { countAdminBlogPosts, listAdminBlogPosts } from "@/lib/admin/blog";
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
    return <BlogList initialPosts={[]} counts={{ all: 0, draft: 0, published: 0 }} role={user.role} />;
  }

  const [posts, counts] = await Promise.all([
    listAdminBlogPosts(user.role, { limit: 100 }),
    countAdminBlogPosts(user.role),
  ]);

  return <BlogList initialPosts={posts} counts={counts} role={user.role} />;
}

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<BlogListFallback />}>
      <BlogData />
    </Suspense>
  );
}

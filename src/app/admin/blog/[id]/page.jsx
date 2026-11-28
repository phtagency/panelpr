import { notFound } from "next/navigation";
import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminBlogPost } from "@/lib/admin/blog";
import { getAdminSession } from "@/lib/admin/session";
import { hasMongoConfiguration } from "@/lib/mongodb";
import PostEditor from "../PostEditor";

export const metadata = { title: "Edit post" };

function EditorFallback() {
  return (
    <div className="max-w-3xl space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-56 w-full rounded-card" />
      <Skeleton className="h-72 w-full rounded-card" />
    </div>
  );
}

async function PostData({ params }) {
  const { id } = await params;
  const { user } = await getAdminSession();
  if (!user) return null;

  const post = hasMongoConfiguration()
    ? await getAdminBlogPost(id, user.role)
    : null;

  if (!post) notFound();

  return <PostEditor initialPost={post} postId={post.id} />;
}

export default function EditPostPage({ params }) {
  return (
    <Suspense fallback={<EditorFallback />}>
      <PostData params={params} />
    </Suspense>
  );
}

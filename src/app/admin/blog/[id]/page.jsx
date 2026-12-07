import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminBlogPostForEditor } from "@/lib/admin/blog";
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

function PostForbidden() {
  return (
    <Card className="max-w-xl text-center">
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-warning/30 bg-warning-bg text-warning">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-display text-xl font-bold">
        This post belongs to an administrator
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Editor accounts can only change articles they created themselves. Ask an
        administrator to make this change, or create a new post of your own.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/admin/blog"
          className="inline-flex h-10 items-center justify-center rounded-control border border-line px-4 text-sm font-semibold text-ink-secondary transition hover:border-brand/50 hover:text-ink"
        >
          Back to blog posts
        </Link>
        <Link
          href="/admin/blog/new"
          className="inline-flex h-10 items-center justify-center rounded-control bg-brand px-4 text-sm font-semibold text-brand-ink transition hover:bg-brand-light"
        >
          Write a new post
        </Link>
      </div>
    </Card>
  );
}

async function PostData({ params }) {
  const { id } = await params;
  const { user } = await getAdminSession();
  if (!user) return null;

  const result = hasMongoConfiguration()
    ? await getAdminBlogPostForEditor(id, user.role)
    : { status: "not_found" };

  if (result.status === "not_found") notFound();
  if (result.status === "forbidden") return <PostForbidden />;

  return <PostEditor initialPost={result.post} postId={result.post.id} />;
}

export default function EditPostPage({ params }) {
  return (
    <Suspense fallback={<EditorFallback />}>
      <PostData params={params} />
    </Suspense>
  );
}

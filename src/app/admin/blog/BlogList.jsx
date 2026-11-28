"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { ExternalLink, FileText, PenLine, Search, Trash } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { buildDeliveryUrl } from "@/lib/cloudinary/shared";
import { formatRelativeTime } from "@/lib/format";

const statusFilters = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
];

export default function BlogList({ initialPosts, counts, role }) {
  const toast = useToast();
  const [posts, setPosts] = useState(initialPosts);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditor = role === "editor";

  const localCounts = useMemo(
    () => ({
      all: posts.length,
      published: posts.filter((post) => post.status === "published").length,
      draft: posts.filter((post) => post.status === "draft").length,
    }),
    [posts],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (status !== "all" && post.status !== status) return false;
      if (!search) return true;
      return (
        post.title.toLowerCase().includes(search) ||
        post.slug.toLowerCase().includes(search) ||
        (post.excerpt ?? "").toLowerCase().includes(search)
      );
    });
  }, [posts, query, status]);

  async function deletePost() {
    if (!pendingDelete) return;
    setIsDeleting(true);

    try {
      const response = await fetch("/api/admin/blog", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: pendingDelete.id }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Post could not be deleted.");
      }

      setPosts((current) => current.filter((post) => post.id !== pendingDelete.id));
      toast.success(`“${pendingDelete.title}” was deleted.`);
      setPendingDelete(null);
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Post could not be deleted.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const showingTruncated = counts.all > posts.length;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Content
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">
            Blog posts
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            {isEditor
              ? "Create drafts and publish articles. Posts owned by administrators are read-only for editors."
              : "Write articles, keep drafts organised and publish to the public blog."}
          </p>
        </div>
        <ButtonLink href="/admin/blog/new" icon={PenLine}>
          New post
        </ButtonLink>
      </header>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-control border border-line bg-panel px-3 sm:max-w-xs sm:flex-1">
          <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, slug or excerpt…"
            aria-label="Search posts"
            className="search-input h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
          />
        </div>

        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {statusFilters.map((filter) => {
            const active = status === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatus(filter.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-brand/40 bg-brand/10 text-brand-light"
                    : "border-line text-ink-secondary hover:border-brand/30 hover:text-ink"
                }`}
              >
                {filter.label}
                <span className="tabular-nums text-[11px] text-muted">
                  {localCounts[filter.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {showingTruncated ? (
        <p className="mt-3 text-xs text-muted">
          Showing the {posts.length} most recently updated posts of {counts.all}. Use
          search to narrow the list.
        </p>
      ) : null}

      <div className="mt-5">
        {filtered.length ? (
          <ul className="space-y-2.5">
            {filtered.map((post) => (
              <li
                key={post.id}
                className="rounded-card border border-line bg-panel p-4 transition hover:border-brand/25 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {post.imageUrl ? (
                      <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-panel-raised sm:block">
                        <Image
                          src={buildDeliveryUrl(post.imageUrl, {
                            width: 240,
                            height: 160,
                          })}
                          alt=""
                          width={240}
                          height={160}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={post.status === "published" ? "success" : "warning"}>
                        {post.status === "published" ? "Published" : "Draft"}
                      </Badge>
                      <span className="text-[11px] text-muted">
                        Updated {formatRelativeTime(post.updatedAt)}
                      </span>
                    </div>
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="mt-2 block truncate font-display text-lg font-bold transition hover:text-brand"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                      /blog/{post.slug}
                    </p>
                    {post.excerpt ? (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                        {post.excerpt}
                      </p>
                    ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {post.status === "published" ? (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open “${post.title}” on the public blog`}
                        className="grid h-9 w-9 place-items-center rounded-control border border-line text-ink-secondary transition hover:border-brand/40 hover:text-ink"
                      >
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    ) : null}
                    <ButtonLink
                      href={`/admin/blog/${post.id}`}
                      variant="secondary"
                      size="sm"
                      icon={PenLine}
                    >
                      Edit
                    </ButtonLink>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash}
                      onClick={() => setPendingDelete(post)}
                      aria-label={`Delete “${post.title}”`}
                      className="text-muted hover:text-danger"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={FileText}
            title={posts.length ? "No posts match your filters" : "No articles yet"}
            description={
              posts.length
                ? "Try a different search term or status filter."
                : "Create your first draft — you can keep editing until you publish."
            }
            action={
              posts.length ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <ButtonLink href="/admin/blog/new" icon={PenLine}>
                  Write a post
                </ButtonLink>
              )
            }
          />
        )}
      </div>

      <Dialog
        open={Boolean(pendingDelete)}
        onClose={() => {
          if (!isDeleting) setPendingDelete(null);
        }}
        title="Delete this post?"
        description="This removes the article and its public URL. It cannot be undone."
        tone="danger"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={deletePost} loading={isDeleting}>
              Delete post
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">
          “{pendingDelete?.title}” will be permanently deleted
          {pendingDelete?.status === "published"
            ? ` and /blog/${pendingDelete.slug} will stop working.`
            : "."}
        </p>
      </Dialog>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, ExternalLink, Image as ImageIcon, PenLine, Save, Send, Trash } from "lucide-react";
import ArticleBody from "@/components/ArticleBody";
import CloudinaryImage from "@/components/CloudinaryImage";
import MediaPickerDialog from "@/components/media/MediaPickerDialog";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Dialog from "@/components/ui/Dialog";
import Field from "@/components/ui/Field";
import SaveBar from "@/components/ui/SaveBar";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import RichTextEditor from "./RichTextEditor";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}

function plainText(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function PostEditor({ initialPost = null, postId = null }) {
  const router = useRouter();
  const toast = useToast();

  const [id, setId] = useState(postId);
  const [post, setPost] = useState({
    title: initialPost?.title ?? "",
    slug: initialPost?.slug ?? "",
    excerpt: initialPost?.excerpt ?? "",
    content: initialPost?.content ?? "",
    imageUrl: initialPost?.imageUrl ?? "",
    imageAlt: initialPost?.imageAlt ?? "",
    imagePublicId: initialPost?.imagePublicId ?? "",
  });
  const [baseline, setBaseline] = useState(post);
  const [status, setStatus] = useState(initialPost?.status ?? "draft");
  const [updatedAt, setUpdatedAt] = useState(initialPost?.updatedAt ?? null);
  const [previousSlugs, setPreviousSlugs] = useState(initialPost?.previousSlugs ?? []);
  const [savingStatus, setSavingStatus] = useState(null);
  const [autosavedAt, setAutosavedAt] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost?.slug));

  const dirty = useMemo(
    () => JSON.stringify(post) !== JSON.stringify(baseline),
    [post, baseline],
  );

  const bodyText = useMemo(() => plainText(post.content), [post.content]);
  const wordCount = bodyText ? bodyText.split(" ").length : 0;
  const canSave =
    post.title.trim().length > 0 &&
    post.excerpt.trim().length > 0 &&
    bodyText.length > 0;
  const slugValue = post.slug.trim();
  const slugError = slugValue && !slugPattern.test(slugValue)
    ? "Use lowercase letters, numbers and single hyphens."
    : undefined;

  function update(field, value) {
    setError("");
    setPost((current) => {
      const next = { ...current, [field]: value };
      if (field === "title" && !slugTouched) {
        next.slug = slugify(value);
      }
      if (field === "slug") {
        next.slug = value.toLowerCase();
      }
      return next;
    });
  }

  function setCover(media) {
    setError("");
    setPost((current) => ({
      ...current,
      imageUrl: media?.url ?? "",
      imagePublicId: media?.publicId ?? "",
      imageAlt: media?.alt ?? "",
    }));
    setCoverOpen(false);
  }

  async function save(nextStatus, { silent = false } = {}) {
    if (!canSave) {
      if (!silent) {
        setError("Add a title, an excerpt and some article content before saving.");
      }
      return false;
    }
    if (slugError) {
      if (!silent) setError(slugError);
      return false;
    }

    setSavingStatus(nextStatus);
    if (!silent) setError("");

    try {
      const response = await fetch("/api/admin/blog", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...(id ? { id } : {}),
          post: {
            title: post.title,
            slug: slugValue || slugify(post.title),
            excerpt: post.excerpt,
            content: post.content,
            status: nextStatus,
            imageUrl: post.imageUrl,
            imageAlt: post.imageAlt,
            imagePublicId: post.imagePublicId,
          },
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The post could not be saved.");
      }

      const saved = payload.post;
      const next = {
        title: saved.title,
        slug: saved.slug,
        excerpt: saved.excerpt,
        content: saved.content,
        imageUrl: saved.imageUrl ?? "",
        imageAlt: saved.imageAlt ?? "",
        imagePublicId: saved.imagePublicId ?? "",
      };
      setPost(next);
      setBaseline(next);
      setStatus(saved.status);
      setUpdatedAt(saved.updatedAt);
      setPreviousSlugs(saved.previousSlugs ?? []);
      setSlugTouched(true);

      if (!id) {
        setId(saved.id);
        router.replace(`/admin/blog/${saved.id}`, { scroll: false });
      }

      if (silent) {
        setAutosavedAt(saved.updatedAt ?? new Date().toISOString());
      } else {
        setAutosavedAt(null);
        toast.success(
          nextStatus === "published" ? "Post published." : "Draft saved.",
        );
      }
      return true;
    } catch (saveError) {
      const message =
        saveError instanceof Error && saveError.message
          ? saveError.message
          : "The post could not be saved. Please try again.";
      // A silent autosave must never replace the visible error state with a
      // toast the author cannot connect to an action.
      if (!silent) {
        setError(message);
        toast.error(message);
      }
      return false;
    } finally {
      setSavingStatus(null);
    }
  }

  async function confirmPublish() {
    const saved = await save("published");
    if (saved) setPublishOpen(false);
  }

  // Keeps the global ⌘S / ⌘↵ listener stable across renders instead of
  // re-registering it on every keystroke.
  const shortcutRef = useRef({
    save,
    saving: false,
    openPublish: () => setPublishOpen(true),
    autosave: () => {},
  });

  useEffect(() => {
    shortcutRef.current = {
      save,
      saving: Boolean(savingStatus),
      openPublish: () => setPublishOpen(true),
      autosave: () => save(status, { silent: true }),
    };
  });

  // Idle autosave: only for posts that already exist, so a brand-new editor can
  // never litter the blog with empty drafts. Fires 25s after the last change.
  useEffect(() => {
    if (!id || !dirty || savingStatus) return undefined;
    if (!canSave || slugError) return undefined;

    const timer = setTimeout(() => {
      shortcutRef.current.autosave();
    }, 25_000);

    return () => clearTimeout(timer);
  }, [id, dirty, savingStatus, canSave, slugError, post]);

  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  useEffect(() => {
    function onKeyDown(event) {
      const meta = event.metaKey || event.ctrlKey;
      if (!meta) return;
      const latest = shortcutRef.current;

      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!latest.saving) latest.save("draft");
      }

      if (event.key === "Enter") {
        event.preventDefault();
        latest.openPublish();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="max-w-3xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Content
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {post.title || "Untitled post"}
            </h1>
            <Badge tone={status === "published" ? "success" : "warning"}>
              {status === "published" ? "Published" : "Draft"}
            </Badge>
          </div>
          <p className="mt-1.5 text-xs text-muted" suppressHydrationWarning>
            {updatedAt
              ? `Last saved ${formatRelativeTime(updatedAt)} (${formatDateTime(updatedAt)})`
              : "Not saved yet"}
          </p>
        </div>

        {status === "published" && post.slug ? (
          <a
            href={`/blog/${post.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Open article
          </a>
        ) : null}
      </header>

      {error ? (
        <div className="mt-5">
          <Alert tone="danger" title="Changes not saved">
            {error}
          </Alert>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        <Card>
          <div className="space-y-4">
            <Field
              id="post-title"
              label="Title"
              value={post.title}
              onChange={(value) => update("title", value)}
              maxLength={140}
              recommended={70}
              help="The headline shown on the blog and in search results."
              required
            />
            <Field
              id="post-slug"
              label="URL slug"
              value={post.slug}
              onChange={(value) => update("slug", value)}
              maxLength={100}
              error={slugError}
              help={`Public URL: /blog/${slugValue || slugify(post.title) || "your-post"}. Changing it later permanently redirects the old address.`}
            />
            <Field
              id="post-excerpt"
              label="Excerpt"
              value={post.excerpt}
              onChange={(value) => update("excerpt", value)}
              maxLength={280}
              recommended={160}
              multiline
              rows={3}
              help="Shown on the blog index and in search previews."
              required
            />
            {previousSlugs.length ? (
              <p className="text-xs leading-relaxed text-muted">
                Older addresses redirect here:{" "}
                {previousSlugs.map((slug, index) => (
                  <span key={slug}>
                    {index > 0 ? ", " : ""}
                    <code className="font-mono">/blog/{slug}</code>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Cover image
              </p>
              <p className="mt-1 text-xs text-muted">
                Shown on the blog index and in social previews.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={ImageIcon}
                onClick={() => setCoverOpen(true)}
              >
                {post.imageUrl ? "Change" : "Choose image"}
              </Button>
              {post.imageUrl ? (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Trash}
                  onClick={() => setCover(null)}
                >
                  Remove
                </Button>
              ) : null}
            </div>
          </div>

          {post.imageUrl ? (
            <div className="grid gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
              <div className="overflow-hidden rounded-control border border-line bg-panel-raised">
                <CloudinaryImage
                  src={post.imageUrl}
                  alt={post.imageAlt || "Cover image"}
                  width={640}
                  height={360}
                  aspect={16 / 9}
                  widths={[320, 480, 640]}
                  sizes="220px"
                  className="h-full w-full object-cover"
                />
              </div>
              <Field
                id="cover-alt"
                label="Cover alt text"
                value={post.imageAlt}
                onChange={(value) => update("imageAlt", value)}
                maxLength={200}
                help="Describe the image for screen readers and social previews."
              />
            </div>
          ) : (
            <div className="rounded-control border border-dashed border-line px-4 py-8 text-center">
              <ImageIcon size={20} className="mx-auto text-muted" aria-hidden="true" />
              <p className="mt-2 text-sm text-muted">
                No cover image yet — social previews will use the site default.
              </p>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {preview ? "Preview" : "Content"}
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[11px] tabular-nums text-muted">
                {wordCount} word{wordCount === 1 ? "" : "s"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                icon={preview ? PenLine : Eye}
                onClick={() => setPreview((current) => !current)}
              >
                {preview ? "Keep writing" : "Preview"}
              </Button>
            </div>
          </div>

          {preview ? (
            <div className="rounded-control border border-line bg-panel-raised p-5">
              <h2 className="font-display text-2xl font-bold leading-tight">
                {post.title || "Untitled post"}
              </h2>
              {post.excerpt ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {post.excerpt}
                </p>
              ) : null}
              <div className="mt-5 border-t border-line pt-5">
                {bodyText ? (
                  <ArticleBody html={post.content} />
                ) : (
                  <p className="text-sm text-muted">
                    Nothing to preview yet — start writing to see the article here.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {/* Kept mounted while previewing so the caret, selection and undo
              history survive a preview round-trip. */}
          <div className={preview ? "hidden" : undefined}>
            <RichTextEditor
              initialHtml={post.content}
              onChange={(value) => update("content", value)}
            />
          </div>
        </Card>
      </div>

      <SaveBar
        dirty={dirty}
        saving={Boolean(savingStatus)}
        savedLabel={
          autosavedAt
            ? `Autosaved ${formatRelativeTime(autosavedAt)}`
            : updatedAt
              ? `Saved ${formatRelativeTime(updatedAt)}`
              : "Not saved yet"
        }
        onSave={() => save("draft")}
        saveLabel="Save draft"
        disabled={!canSave}
      >
        <Button
          variant="secondary"
          size="sm"
          icon={preview ? PenLine : Eye}
          onClick={() => setPreview((current) => !current)}
        >
          {preview ? "Write" : "Preview"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={Save}
          onClick={() => save("draft")}
          loading={savingStatus === "draft"}
          disabled={Boolean(savingStatus) || !canSave}
        >
          Save draft
        </Button>
        <Button
          size="sm"
          icon={Send}
          onClick={() => setPublishOpen(true)}
          loading={savingStatus === "published"}
          disabled={Boolean(savingStatus) || !canSave}
        >
          {status === "published" ? "Update live post" : "Publish"}
        </Button>
      </SaveBar>

      <Dialog
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title={
          status === "published" ? "Update the live article?" : "Publish this article?"
        }
        description="Published articles are visible to everyone at the public URL."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setPublishOpen(false)}>
              Keep editing
            </Button>
            <Button
              size="sm"
              icon={Send}
              onClick={confirmPublish}
              loading={savingStatus === "published"}
            >
              {status === "published" ? "Update article" : "Publish article"}
            </Button>
          </>
        }
      >
        <dl className="space-y-2 text-sm">
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-muted">Title</dt>
            <dd className="min-w-0 flex-1 font-medium text-ink">
              {post.title || "Untitled post"}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-muted">URL</dt>
            <dd className="min-w-0 flex-1 break-all font-mono text-xs text-ink-secondary">
              /blog/{slugValue || slugify(post.title) || "your-post"}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-muted">Excerpt</dt>
            <dd className="min-w-0 flex-1 text-ink-secondary">{post.excerpt}</dd>
          </div>
        </dl>
        {!slugValue ? (
          <p className="mt-4 text-xs leading-relaxed text-muted">
            No slug was entered, so one will be generated from the title.
          </p>
        ) : null}
      </Dialog>

      <MediaPickerDialog
        open={coverOpen}
        onClose={() => setCoverOpen(false)}
        onSelect={setCover}
        title="Choose a cover image"
        description="Cover images appear on the blog index and in social previews."
        confirmLabel="Use as cover"
      />
    </div>
  );
}

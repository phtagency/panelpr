"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const emptyPost = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  previousSlugs: [],
};

function BlogField({ id, label, value, onChange, help, multiline = false }) {
  const className =
    "mt-2 w-full rounded-xl border border-line bg-page px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${className} resize-y`}
          rows={12}
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={className}
        />
      )}
      {help ? <p className="mt-2 text-xs leading-relaxed text-muted">{help}</p> : null}
    </div>
  );
}

function RichTextEditor({ initialContent, onChange }) {
  const editorRef = useRef(null);
  const initialContentRef = useRef(initialContent);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialContentRef.current || "<p><br></p>";
    }
  }, []);

  function runCommand(command, value) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    onChange(editorRef.current?.innerHTML ?? "");
  }

  function addLink() {
    const url = window.prompt("Enter a link URL");
    if (url) runCommand("createLink", url);
  }

  const tools = [
    ["bold", "Bold", "B"],
    ["italic", "Italic", "I"],
    ["underline", "Underline", "U"],
    ["formatBlock", "Heading 2", "H2", "<h2>"],
    ["formatBlock", "Heading 3", "H3", "<h3>"],
    ["formatBlock", "Paragraph", "P", "<p>"],
    ["insertUnorderedList", "Bulleted list", "• List"],
    ["insertOrderedList", "Numbered list", "1. List"],
    ["formatBlock", "Quote", "Quote", "<blockquote>"],
    ["insertHorizontalRule", "Divider", "—"],
    ["removeFormat", "Clear formatting", "Clear"],
  ];

  return (
    <div>
      <span className="text-sm font-semibold text-ink">Article content</span>
      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-page focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        <div
          aria-label="Formatting toolbar"
          className="flex flex-wrap gap-1 border-b border-line bg-surface-alt p-2"
        >
          {tools.map(([command, label, text, value]) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand(command, value)}
              className="min-h-9 rounded-lg border border-transparent px-2.5 text-xs font-semibold text-ink-secondary transition hover:border-line hover:bg-surface hover:text-brand"
            >
              {text}
            </button>
          ))}
          <button
            type="button"
            title="Insert link"
            aria-label="Insert link"
            onMouseDown={(event) => event.preventDefault()}
            onClick={addLink}
            className="min-h-9 rounded-lg border border-transparent px-2.5 text-xs font-semibold text-ink-secondary transition hover:border-line hover:bg-surface hover:text-brand"
          >
            Link
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Article content"
          aria-multiline="true"
          onInput={(event) => onChange(event.currentTarget.innerHTML)}
          className="min-h-[320px] px-4 py-4 text-sm leading-7 text-ink outline-none [&_a]:text-brand [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-brand/30 [&_blockquote]:pl-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Use the toolbar to format headings, emphasis, links, quotes, and lists.
        Pasted content is cleaned before publishing.
      </p>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Not published";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminBlog() {
  const { user } = useAuth();
  const isEditor = user.role === "editor";
  const [posts, setPosts] = useState([]);
  const [post, setPost] = useState(emptyPost);
  const [editingId, setEditingId] = useState(null);
  const [editorVersion, setEditorVersion] = useState(0);
  const [status, setStatus] = useState("draft");
  const [savingStatus, setSavingStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPosts() {
    try {
      const response = await fetch("/api/admin/blog", {
        credentials: "same-origin",
        cache: "no-store",
      });
      setError("");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Posts could not be loaded.");
      setPosts(payload.posts);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Posts could not be loaded.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/blog", {
      credentials: "same-origin",
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || "Posts could not be loaded.");
        }
        return payload.posts;
      })
      .then((loadedPosts) => {
        if (active) setPosts(loadedPosts);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Posts could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function startNewPost() {
    setEditingId(null);
    setPost(emptyPost);
    setEditorVersion((current) => current + 1);
    setStatus("draft");
    setError("");
    setNotice("");
  }

  function editPost(existingPost) {
    setEditingId(existingPost.id);
    setPost({
      title: existingPost.title,
      slug: existingPost.slug,
      excerpt: existingPost.excerpt,
      content: existingPost.content,
      previousSlugs: existingPost.previousSlugs,
    });
    setEditorVersion((current) => current + 1);
    setStatus(existingPost.status);
    setError("");
    setNotice("");
  }

  function updateField(name, value) {
    setPost((current) => ({ ...current, [name]: value }));
    setNotice("");
  }

  async function savePost(nextStatus) {
    setIsSaving(true);
    setSavingStatus(nextStatus);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/blog", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          post: { ...post, status: nextStatus },
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Post could not be saved.");

      setPost({
        title: payload.post.title,
        slug: payload.post.slug,
        excerpt: payload.post.excerpt,
        content: payload.post.content,
        previousSlugs: payload.post.previousSlugs,
      });
      setEditingId(payload.post.id);
      setEditorVersion((current) => current + 1);
      setStatus(payload.post.status);
      setNotice(nextStatus === "published" ? "Post published." : "Draft saved.");
      await loadPosts();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Post could not be saved.",
      );
    } finally {
      setIsSaving(false);
      setSavingStatus(null);
    }
  }

  async function removePost(postId) {
    if (!window.confirm("Delete this post permanently?")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/blog", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: postId }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Post could not be deleted.");

      setPosts((current) => current.filter((item) => item.id !== postId));
      if (editingId === postId) startNewPost();
      setNotice("Post deleted.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Post could not be deleted.",
      );
    }
  }

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand">Content studio</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Blog posts</h1>
          <p className="mt-2 text-sm text-muted">
            {isEditor
              ? "Edit and publish available posts. Administrator posts are restricted."
              : "Write articles, save drafts, and publish them to your public blog."}
          </p>
        </div>
        <button
          type="button"
          onClick={startNewPost}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          Write a post
        </button>
      </div>

      {error ? (
        <p role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="mb-5 rounded-xl border border-mint/20 bg-mint-bg px-4 py-3 text-sm font-medium text-mint">
          {notice}
        </p>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">
                {isEditor ? "Available articles" : "All articles"}
              </h2>
              <p className="mt-1 text-xs text-muted">
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </p>
            </div>
            <Link
              href="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View blog ↗
            </Link>
          </div>
          {isLoading ? (
            <p className="py-8 text-sm text-muted">Loading posts…</p>
          ) : posts.length ? (
            <div className="space-y-3">
              {posts.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 ${
                    editingId === item.id
                      ? "border-brand/40 bg-brand/5"
                      : "border-line-light bg-page"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => editPost(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block truncate text-sm font-semibold">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-muted">
                        {item.status === "published" ? "Published" : "Draft"} ·{" "}
                        {formatDate(item.publishedAt || item.updatedAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removePost(item.id)}
                      className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-muted transition hover:bg-red-950/40 hover:text-red-300"
                      aria-label={`Delete ${item.title}`}
                    >
                      Delete
                    </button>
                  </div>
                  {item.status === "published" ? (
                    <Link
                      href={`/blog/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex text-xs font-semibold text-brand hover:underline"
                    >
                      Open article ↗
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line p-6 text-center">
              <p className="text-sm font-semibold">
                {isEditor ? "No editable articles yet" : "No articles yet"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Create a draft or publish an article to get started.
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                {editingId ? "Edit article" : "New article"}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                {post.title || "Untitled post"}
              </h2>
            </div>
            <span className="rounded-full bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink-secondary">
              {status === "published" ? "Published" : "Draft"}
            </span>
          </div>

          <div className="space-y-5">
            <BlogField
              id="blog-title"
              label="Title"
              value={post.title}
              onChange={(value) => updateField("title", value)}
              help={`${post.title.length}/140`}
            />
            <BlogField
              id="blog-slug"
              label="URL slug"
              value={post.slug}
              onChange={(value) => updateField("slug", value)}
              help={`Public URL: /blog/${post.slug || "generated-from-title"}. You can edit this slug; previous URLs permanently redirect here.`}
            />
            <BlogField
              id="blog-excerpt"
              label="Excerpt"
              value={post.excerpt}
              onChange={(value) => updateField("excerpt", value)}
              help={`${post.excerpt.length}/280 · Shown on the blog index and in search previews.`}
              multiline
            />
            <RichTextEditor
              key={editorVersion}
              initialContent={post.content}
              onChange={(value) => updateField("content", value)}
            />
            {post.previousSlugs?.length ? (
              <p className="text-xs leading-relaxed text-muted">
                Previous URL{post.previousSlugs.length === 1 ? "" : "s"}{" "}
                {post.previousSlugs.length === 1 ? "redirects" : "redirect"} to
                this article:{" "}
                {post.previousSlugs.map((slug, index) => (
                  <span key={slug}>
                    {index > 0 ? ", " : ""}
                    <code>/blog/{slug}</code>
                  </span>
                ))}
              </p>
            ) : null}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line-light pt-5">
            <p className="text-xs text-muted">
              {editingId ? `Last updated ${formatDate(posts.find((item) => item.id === editingId)?.updatedAt)}` : "Saved securely to MongoDB"}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => savePost("draft")}
                disabled={isSaving}
                className="rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink-secondary transition hover:border-brand hover:text-brand disabled:opacity-50"
              >
                {isSaving && savingStatus === "draft" ? "Saving…" : "Save draft"}
              </button>
              <button
                type="button"
                onClick={() => savePost("published")}
                disabled={isSaving}
                className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50"
              >
                {isSaving && savingStatus === "published" ? "Publishing…" : "Publish"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

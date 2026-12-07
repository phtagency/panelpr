import "server-only";
import { ObjectId } from "mongodb";
import { io } from "next/cache";
import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";

const blogCollection = "blog_posts";
const maximumContentLength = 30_000;
let blogSlugIndexPromise;

function sanitizeBlogHtml(content) {
  return sanitizeHtml(content, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "hr",
      "figure",
      "figcaption",
      "img",
    ],
    allowedAttributes: {
      a: ["href"],
      img: ["src", "alt", "width", "height", "loading"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    allowProtocolRelative: false,
    // Block-level normalisation. contentEditable inserts <div> for paragraphs in
    // Chromium, and pasted documents often arrive with <h1>/<h5>/<h6> and styled
    // <span>s. Renaming them here keeps the article structure instead of
    // silently dropping those tags (and with them every paragraph and heading).
    transformTags: {
      div: "p",
      h1: "h2",
      h5: "h3",
      h6: "h3",
      b: "strong",
      i: "em",
      span: (tagName, attribs) => {
        const style = String(attribs.style ?? "").toLowerCase();
        if (/font-weight\s*:\s*(bold|[6-9]00)/.test(style)) {
          return { tagName: "strong", attribs: {} };
        }
        if (/font-style\s*:\s*italic/.test(style)) {
          return { tagName: "em", attribs: {} };
        }
        if (/text-decoration[^;]*underline/.test(style)) {
          return { tagName: "u", attribs: {} };
        }
        // <span> is not in the allow-list, so this unwraps it and keeps the text.
        return { tagName, attribs: {} };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          alt: attribs.alt ?? "",
          loading: "lazy",
        },
      }),
    },
  });
}

function isValidCoverImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function plainTextToHtml(content) {
  return content
    .split(/\n\s*\n/)
    .map(
      (paragraph) =>
        `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`,
    )
    .join("");
}

function toPublicPost(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content:
      post.contentFormat === "html"
        ? sanitizeBlogHtml(post.content)
        : plainTextToHtml(post.content),
    previousSlugs: Array.isArray(post.slugHistory) ? post.slugHistory : [],
    status: post.status,
    author: post.author,
    imageUrl: post.imageUrl ?? "",
    imageAlt: post.imageAlt ?? "",
    imagePublicId: post.imagePublicId ?? "",
    publishedAt: post.publishedAt?.toISOString() ?? null,
    updatedAt: post.updatedAt?.toISOString() ?? null,
  };
}

function toBlogListItem(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    status: post.status,
    author: post.author,
    imageUrl: post.imageUrl ?? "",
    imageAlt: post.imageAlt ?? "",
    imagePublicId: post.imagePublicId ?? "",
    publishedAt: post.publishedAt?.toISOString() ?? null,
    updatedAt: post.updatedAt?.toISOString() ?? null,
  };
}

function createSlug(value) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 100)
      .replace(/-$/g, "") || "blog-post"
  );
}

export function validateBlogPost(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Submit a blog post." };
  }

  const { title, excerpt, content, status, imageUrl, imageAlt, imagePublicId } = input;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 140) {
    return { error: "Title must be between 1 and 140 characters." };
  }
  if (
    typeof excerpt !== "string" ||
    !excerpt.trim() ||
    excerpt.trim().length > 280
  ) {
    return { error: "Excerpt must be between 1 and 280 characters." };
  }
  if (
    typeof content !== "string" ||
    !content.trim() ||
    content.length > 100_000
  ) {
    return {
      error: "Article content must be provided and no larger than 100,000 characters.",
    };
  }
  const safeContent = sanitizeBlogHtml(content);
  const plainContent = sanitizeHtml(safeContent, {
    allowedTags: [],
    allowedAttributes: {},
  });
  if (!plainContent.trim() || plainContent.length > maximumContentLength) {
    return {
      error: `Article must include readable text and stay under ${maximumContentLength} characters.`,
    };
  }
  if (status !== "draft" && status !== "published") {
    return { error: "Choose whether to save the post as a draft or publish it." };
  }

  const slug =
    typeof input.slug === "string" && input.slug.trim()
      ? input.slug.trim().toLowerCase()
      : createSlug(title.trim());
  if (
    slug.length > 100 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    return {
      error: "Slug may contain lowercase letters, numbers, and single hyphens.",
    };
  }

  let normalizedImageUrl = "";
  if (imageUrl !== undefined && imageUrl !== null && imageUrl !== "") {
    if (isValidCoverImageUrl(imageUrl)) {
      normalizedImageUrl = imageUrl.trim();
    } else {
      return {
        error: "The cover image must be a secure https image URL.",
      };
    }
  }

  const normalizedImageAlt =
    typeof imageAlt === "string" ? imageAlt.trim().slice(0, 200) : "";
  const normalizedImagePublicId =
    normalizedImageUrl &&
    typeof imagePublicId === "string" &&
    imagePublicId.trim() &&
    imagePublicId.trim().length <= 300
      ? imagePublicId.trim()
      : "";

  return {
    post: {
      title: title.trim(),
      slug,
      excerpt: excerpt.trim(),
      content: safeContent,
      contentFormat: "html",
      status,
      imageUrl: normalizedImageUrl,
      imageAlt: normalizedImageAlt,
      imagePublicId: normalizedImagePublicId,
    },
  };
}

async function getPostsCollection() {
  const collection = (await getMongoDb()).collection(blogCollection);
  if (!blogSlugIndexPromise) {
    blogSlugIndexPromise = collection
      .createIndexes([
        { key: { slug: 1 }, name: "unique_blog_post_slug", unique: true },
        { key: { status: 1, updatedAt: -1 }, name: "blog_posts_by_status_updated" },
        {
          // Keyset pagination for the admin list: (updatedAt, _id) descending.
          key: { updatedAt: -1, _id: -1 },
          name: "blog_posts_by_updated_cursor",
        },
      ])
      .catch((error) => {
        blogSlugIndexPromise = null;
        throw error;
      });
  }
  await blogSlugIndexPromise;
  return collection;
}

export async function listAdminBlogPosts(
  role = "admin",
  { status = "all", query = "", limit = 60 } = {},
) {
  if (!hasBlogAccess(role)) return [];

  const posts = await (await getPostsCollection())
    .find(buildAdminFilter(role, status, query))
    .sort({ updatedAt: -1 })
    .limit(Math.min(Math.max(Number(limit) || 60, 1), 200))
    .toArray();
  return posts.map(toBlogListItem);
}

/**
 * Cursor-paginated admin list. The dashboard uses this so search and status
 * filters run in MongoDB instead of over whatever page happened to be loaded.
 */
export async function listAdminBlogPostsPage(
  role = "admin",
  { status = "all", query = "", limit = 20, cursor = null } = {},
) {
  if (!hasBlogAccess(role)) {
    return { posts: [], hasMore: false, nextCursor: null };
  }

  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const filter = buildAdminFilter(role, status, query);
  const parsedCursor = decodePostCursor(cursor);
  if (parsedCursor) {
    filter.$and = [
      {
        $or: [
          { updatedAt: { $lt: parsedCursor.updatedAt } },
          { updatedAt: parsedCursor.updatedAt, _id: { $lt: parsedCursor.id } },
        ],
      },
    ];
  }

  const records = await (await getPostsCollection())
    .find(filter)
    .sort({ updatedAt: -1, _id: -1 })
    .limit(pageSize + 1)
    .toArray();

  const posts = records.slice(0, pageSize);
  const hasMore = records.length > pageSize;
  const last = posts[posts.length - 1];

  return {
    posts: posts.map(toBlogListItem),
    hasMore,
    nextCursor: hasMore && last ? encodePostCursor(last) : null,
  };
}

function encodePostCursor(post) {
  return Buffer.from(
    JSON.stringify({
      updatedAt: post.updatedAt ? new Date(post.updatedAt).toISOString() : null,
      id: post._id.toString(),
    }),
  ).toString("base64url");
}

function decodePostCursor(cursor) {
  if (typeof cursor !== "string" || !cursor) return null;

  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf-8"));
    if (typeof parsed?.id !== "string" || !ObjectId.isValid(parsed.id)) return null;
    if (!parsed.updatedAt) return null;
    const updatedAt = new Date(parsed.updatedAt);
    if (Number.isNaN(updatedAt.getTime())) return null;
    return { updatedAt, id: new ObjectId(parsed.id) };
  } catch {
    return null;
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function editorScope(role) {
  return role === "editor"
    ? { createdByRole: { $type: "string", $ne: "admin" } }
    : {};
}

function hasBlogAccess(role) {
  return role === "admin" || role === "editor";
}

function buildAdminFilter(role, status, query) {
  /** @type {Record<string, any>} */
  const filter = { ...editorScope(role) };

  if (status === "draft" || status === "published") {
    filter.status = status;
  }

  if (typeof query === "string" && query.trim()) {
    const pattern = new RegExp(escapeRegExp(query.trim().slice(0, 80)), "i");
    filter.$or = [{ title: pattern }, { slug: pattern }, { excerpt: pattern }];
  }

  return filter;
}

export async function countAdminBlogPosts(role = "admin") {
  if (!hasBlogAccess(role)) return { all: 0, draft: 0, published: 0 };

  const collection = await getPostsCollection();
  const scope = editorScope(role);
  const [all, draft, published] = await Promise.all([
    collection.countDocuments(scope),
    collection.countDocuments({ ...scope, status: "draft" }),
    collection.countDocuments({ ...scope, status: "published" }),
  ]);
  return { all, draft, published };
}

/**
 * Resolves a post for the editor screen and distinguishes "not found" from
 * "exists but is owned by an administrator". Editors get a real explanation
 * instead of Next's generic 404.
 */
export async function getAdminBlogPostForEditor(id, role = "admin") {
  if (!isValidBlogPostId(id)) return { status: "not_found" };

  const post = await (await getPostsCollection()).findOne({
    _id: new ObjectId(id),
  });
  if (!post) return { status: "not_found" };
  if (!canEditBlogPost({ role }, post)) {
    return { status: "forbidden", author: post.author ?? "" };
  }

  return { status: "ok", post: toPublicPost(post) };
}

/**
 * Public blog index. Returns list items only — the full body is sanitized on the
 * article page, so the index never pays for megabytes of HTML it does not use.
 */
export async function listPublishedBlogPosts({ limit = 100 } = {}) {
  await io();
  if (!hasMongoConfiguration()) return [];
  const posts = await (await getPostsCollection())
    .find(
      { status: "published" },
      {
        projection: {
          title: 1,
          slug: 1,
          excerpt: 1,
          status: 1,
          author: 1,
          imageUrl: 1,
          imageAlt: 1,
          imagePublicId: 1,
          publishedAt: 1,
          updatedAt: 1,
        },
      },
    )
    .sort({ publishedAt: -1, _id: -1 })
    .limit(Math.min(Math.max(Number(limit) || 100, 1), 500))
    .toArray();
  return posts.map(toBlogListItem);
}

export const getPublishedBlogPost = cache(async (slug) => {
  await io();
  if (!hasMongoConfiguration()) return null;
  const collection = await getPostsCollection();
  const post = await collection.findOne({
    slug,
    status: "published",
  });
  if (post) return toPublicPost(post);

  const previousPost = await collection.findOne({
    slugHistory: slug,
    status: "published",
  });
  return previousPost
    ? { ...toPublicPost(previousPost), redirectTo: previousPost.slug }
    : null;
});

export function isValidBlogPostId(id) {
  return typeof id === "string" && ObjectId.isValid(id);
}

function canEditBlogPost(user, post) {
  return (
    user.role === "admin" ||
    (user.role === "editor" &&
      typeof post.createdByRole === "string" &&
      post.createdByRole !== "admin")
  );
}

export async function saveBlogPost({ id, post, user }) {
  const collection = await getPostsCollection();
  const existing = id ? await collection.findOne({ _id: new ObjectId(id) }) : null;
  if (id && !existing) return { error: "Blog post was not found.", status: 404 };
  if (existing && !canEditBlogPost(user, existing)) {
    return {
      error: "You don't have permission to change this post.",
      status: 403,
    };
  }
  if (user.role !== "admin" && user.role !== "editor") {
    return { error: "Blog editing access is required.", status: 403 };
  }

  const conflictingPost = await collection.findOne({
    $or: [{ slug: post.slug }, { slugHistory: post.slug }],
    ...(existing ? { _id: { $ne: existing._id } } : {}),
  });
  if (conflictingPost) {
    return {
      error: "That URL slug is already in use. Choose a different slug.",
      status: 409,
    };
  }

  const now = new Date();
  const slugHistory = Array.isArray(existing?.slugHistory)
    ? [...existing.slugHistory]
    : [];
  if (existing && existing.slug !== post.slug) {
    slugHistory.push(existing.slug);
  }
  const document = {
    ...post,
    slugHistory: [...new Set(slugHistory)].filter((slug) => slug !== post.slug),
    author: existing?.author || user.name || user.email,
    createdByUid: existing?.createdByUid || user.uid,
    createdByRole: existing?.createdByRole || user.role,
    publishedAt:
      post.status === "published"
        ? existing?.status === "published"
          ? existing.publishedAt
          : now
        : null,
    updatedAt: now,
  };

  try {
    if (existing) {
      await collection.updateOne({ _id: existing._id }, { $set: document });
      return { post: toPublicPost({ ...existing, ...document }) };
    }

    const result = await collection.insertOne({
      ...document,
      createdAt: now,
    });
    return { post: toPublicPost({ _id: result.insertedId, ...document }) };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return {
        error: "That URL slug is already in use. Choose a different slug.",
        status: 409,
      };
    }
    throw error;
  }
}

export async function deleteBlogPost(id, user) {
  const collection = await getPostsCollection();
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return { error: "Blog post was not found.", status: 404 };
  if (!canEditBlogPost(user, existing)) {
    return {
      error: "You don't have permission to change this post.",
      status: 403,
    };
  }

  const result = await collection.deleteOne({ _id: existing._id });
  return { deleted: result.deletedCount > 0 };
}

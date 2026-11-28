import { metric } from "@vercel/functions";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getRequestAdmin, isSameOriginRequest } from "@/lib/admin/request";
import {
  countAdminBlogPosts,
  deleteBlogPost,
  getAdminBlogPost,
  isValidBlogPostId,
  listAdminBlogPosts,
  saveBlogPost,
  validateBlogPost,
} from "@/lib/admin/blog";

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function withBlogMetrics(operation, handler) {
  return async (...args) => {
    const startedAt = performance.now();
    let outcome = "error";
    try {
      const response = await handler(...args);
      outcome =
        response.status >= 500
          ? "error"
          : response.status >= 400
            ? "denied"
            : "success";
      return response;
    } finally {
      metric("admin.blog.operations", 1, { operation, outcome });
      metric(
        `admin.blog.${operation}_duration_ms`,
        performance.now() - startedAt,
        { outcome },
      );
    }
  };
}

async function readRequestBody(request) {
  const text = await request.text();
  if (text.length > 150_000) {
    return { error: "The blog post request is too large.", status: 413 };
  }

  try {
    return { body: JSON.parse(text) };
  } catch {
    return { error: "A valid JSON request body is required.", status: 400 };
  }
}

export const GET = withBlogMetrics("list", async (request) => {
  try {
    const admin = await getRequestAdmin();
    if (!admin) return jsonResponse({ error: "Admin authentication is required." }, 401);

    const { searchParams } = new URL(request.url);

    const id = searchParams.get("id");
    if (id) {
      const post = await getAdminBlogPost(id, admin.role);
      if (!post) return jsonResponse({ error: "Blog post was not found." }, 404);
      return jsonResponse({ post });
    }

    const status = searchParams.get("status") ?? "all";
    if (!["all", "draft", "published"].includes(status)) {
      return jsonResponse({ error: "Choose a valid post status filter." }, 400);
    }

    const query = (searchParams.get("q") ?? "").slice(0, 80);
    const limit = Number(searchParams.get("limit") ?? 60);
    if (!Number.isFinite(limit) || limit < 1 || limit > 200) {
      return jsonResponse({ error: "The requested page size is invalid." }, 400);
    }

    const [posts, counts] = await Promise.all([
      listAdminBlogPosts(admin.role, { status, query, limit }),
      countAdminBlogPosts(admin.role),
    ]);

    return jsonResponse({ posts, counts });
  } catch {
    console.error("Admin blog posts could not be loaded from MongoDB.");
    return jsonResponse(
      { error: "Blog posts could not be loaded. Please try again later." },
      503,
    );
  }
});

export const POST = withBlogMetrics("writes", (request) => writePost(request));

export const PUT = withBlogMetrics("writes", (request) => writePost(request));

async function writePost(request) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  try {
    const admin = await getRequestAdmin();
    if (!admin) return jsonResponse({ error: "Admin authentication is required." }, 401);

    const parsed = await readRequestBody(request);
    if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);

    const id = request.method === "PUT" ? parsed.body?.id : undefined;
    if (request.method === "PUT" && !isValidBlogPostId(id)) {
      return jsonResponse({ error: "A valid blog post ID is required." }, 400);
    }

    const validation = validateBlogPost(parsed.body?.post);
    if (!validation.post) {
      return jsonResponse({ error: validation.error }, 400);
    }

    const result = await saveBlogPost({
      id,
      post: validation.post,
      user: admin,
    });
    if (result.error) return jsonResponse({ error: result.error }, result.status);

    revalidatePath("/blog");
    revalidatePath(`/blog/${result.post.slug}`);
    for (const previousSlug of result.post.previousSlugs) {
      revalidatePath(`/blog/${previousSlug}`);
    }
    return jsonResponse({ post: result.post }, request.method === "POST" ? 201 : 200);
  } catch {
    console.error("Admin blog post could not be saved to MongoDB.");
    return jsonResponse(
      { error: "Blog post could not be saved. Please try again later." },
      503,
    );
  }
}

export const DELETE = withBlogMetrics("deletes", async (request) => {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin is not allowed." }, 403);
  }

  try {
    const admin = await getRequestAdmin();
    if (!admin) return jsonResponse({ error: "Admin authentication is required." }, 401);

    const parsed = await readRequestBody(request);
    if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);
    if (!isValidBlogPostId(parsed.body?.id)) {
      return jsonResponse({ error: "A valid blog post ID is required." }, 400);
    }

    const result = await deleteBlogPost(parsed.body.id, admin);
    if (result.error) return jsonResponse({ error: result.error }, result.status);
    if (!result.deleted) {
      return jsonResponse({ error: "Blog post was not found." }, 404);
    }

    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    return jsonResponse({ ok: true });
  } catch {
    console.error("Admin blog post could not be deleted from MongoDB.");
    return jsonResponse(
      { error: "Blog post could not be deleted. Please try again later." },
      503,
    );
  }
});

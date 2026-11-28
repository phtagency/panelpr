import { describe, expect, it } from "vitest";
import { validateBlogPost } from "./blog.js";

describe("validateBlogPost", () => {
  const base = {
    title: "A valid title",
    excerpt: "A valid excerpt that is long enough.",
    content: "<p>Valid content here.</p>",
    status: "draft",
  };

  it("accepts a valid draft post", () => {
    const result = validateBlogPost(base);
    expect(result.error).toBeUndefined();
    expect(result.post.title).toBe("A valid title");
    expect(result.post.status).toBe("draft");
  });

  it("accepts a valid published post", () => {
    const result = validateBlogPost({ ...base, status: "published" });
    expect(result.error).toBeUndefined();
    expect(result.post.status).toBe("published");
  });

  it("rejects missing title", () => {
    const result = validateBlogPost({ ...base, title: "" });
    expect(result.error).toContain("Title");
  });

  it("rejects title over 140 chars", () => {
    const result = validateBlogPost({
      ...base,
      title: "a".repeat(141),
    });
    expect(result.error).toContain("Title");
  });

  it("rejects missing excerpt", () => {
    const result = validateBlogPost({ ...base, excerpt: "" });
    expect(result.error).toContain("Excerpt");
  });

  it("rejects excerpt over 280 chars", () => {
    const result = validateBlogPost({
      ...base,
      excerpt: "a".repeat(281),
    });
    expect(result.error).toContain("Excerpt");
  });

  it("rejects missing content", () => {
    const result = validateBlogPost({ ...base, content: "" });
    expect(result.error).toContain("content");
  });

  it("rejects invalid status", () => {
    const result = validateBlogPost({ ...base, status: "archived" });
    expect(result.error).toContain("draft");
  });

  it("rejects non-object input", () => {
    expect(validateBlogPost(null).error).toBeDefined();
    expect(validateBlogPost("string").error).toBeDefined();
    expect(validateBlogPost([1, 2]).error).toBeDefined();
  });

  it("generates a slug from title when not provided", () => {
    const result = validateBlogPost({ ...base, slug: undefined });
    expect(result.post.slug).toBe("a-valid-title");
  });

  it("sanitizes HTML content", () => {
    const result = validateBlogPost({
      ...base,
      content: "<p>Hello</p><script>alert('xss')</script>",
    });
    expect(result.post.content).not.toContain("<script>");
    expect(result.post.content).toContain("<p>Hello</p>");
  });
});
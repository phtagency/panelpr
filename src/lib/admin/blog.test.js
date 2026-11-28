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

  it("keeps paragraphs when the editor sends div blocks", () => {
    const result = validateBlogPost({
      ...base,
      content: "<div>First paragraph.</div><div>Second paragraph.</div>",
    });
    expect(result.post.content).toBe(
      "<p>First paragraph.</p><p>Second paragraph.</p>",
    );
  });

  it("normalises pasted headings and styled spans instead of dropping them", () => {
    const result = validateBlogPost({
      ...base,
      content:
        '<h1>Heading one</h1><h6>Small heading</h6><p><span style="font-weight: bold">Bold</span> and <span style="font-style: italic">italic</span> and <span style="text-decoration: underline">underlined</span></p>',
    });
    expect(result.post.content).toContain("<h2>Heading one</h2>");
    expect(result.post.content).toContain("<h3>Small heading</h3>");
    expect(result.post.content).toContain("<strong>Bold</strong>");
    expect(result.post.content).toContain("<em>italic</em>");
    expect(result.post.content).toContain("<u>underlined</u>");
  });

  it("keeps lists and links while dropping unsupported markup", () => {
    const result = validateBlogPost({
      ...base,
      content:
        '<p>Intro</p><ul><li>One</li></ul><ol><li>Two</li></ol><p><a href="https://example.com">Link</a></p><iframe src="https://example.com"></iframe>',
    });
    expect(result.post.content).toContain("<ul><li>One</li></ul>");
    expect(result.post.content).toContain("<ol><li>Two</li></ol>");
    expect(result.post.content).toContain(
      '<a href="https://example.com">Link</a>',
    );
    expect(result.post.content).not.toContain("iframe");
  });

  it("keeps every formatting tool the editor can produce", () => {
    const editorSnapshot = [
      "<h2>Heading two</h2>",
      "<h3>Heading three</h3>",
      "<h4>Heading four</h4>",
      "<p><b>Bold</b> <i>Italic</i> <u>Underline</u> <s>Struck</s> <strong>strong</strong> <em>em</em></p>",
      "<blockquote>Quoted line</blockquote>",
      "<ul><li>Bullet one</li><li>Bullet two</li></ul>",
      "<ol><li>First</li><li>Second</li></ol>",
      '<p><a href="https://example.com">Link</a></p>',
      "<hr>",
      '<figure><img src="https://res.cloudinary.com/demo/image/upload/sample.jpg" alt="Caption text"><figcaption>Caption text</figcaption></figure>',
    ].join("");

    const result = validateBlogPost({ ...base, content: editorSnapshot });
    expect(result.error).toBeUndefined();

    const html = result.post.content;
    for (const expected of [
      "<h2>Heading two</h2>",
      "<h3>Heading three</h3>",
      "<h4>Heading four</h4>",
      "<strong>Bold</strong>",
      "<em>Italic</em>",
      "<u>Underline</u>",
      "<s>Struck</s>",
      "<blockquote>Quoted line</blockquote>",
      "<ul><li>Bullet one</li><li>Bullet two</li></ul>",
      "<ol><li>First</li><li>Second</li></ol>",
      '<a href="https://example.com">Link</a>',
      "<figcaption>Caption text</figcaption>",
      'src="https://res.cloudinary.com/demo/image/upload/sample.jpg"',
    ]) {
      expect(html).toContain(expected);
    }
    expect(html).toMatch(/<hr\s*\/?>/);
  });
});
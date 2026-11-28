import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import ArticleBody from "@/components/ArticleBody";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { buildDeliveryUrl } from "@/lib/cloudinary/shared";
import { getPublishedBlogPost } from "@/lib/admin/blog";
import { initialsFor } from "@/lib/format";

const siteUrl = "https://panelpr.com";
const wordsPerMinute = 200;

async function getPostFromParams(params) {
  const { slug } = await params;
  return getPublishedBlogPost(slug);
}

export async function generateMetadata({ params }) {
  const post = await getPostFromParams(params);
  if (!post) return { title: "Article not found | Panel PR" };
  return {
    title: `${post.title} | Panel PR`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [post.author],
      url: `/blog/${post.slug}`,
      images: post.imageUrl
        ? [{ url: post.imageUrl, alt: post.imageAlt || post.title }]
        : [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.imageUrl ? [post.imageUrl] : ["/opengraph-image"],
    },
  };
}

async function MetadataConnection() {
  await connection();
  return null;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function estimateReadingMinutes(html) {
  const text = String(html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return 1;
  return Math.max(1, Math.round(text.split(" ").length / wordsPerMinute));
}

function articleStructuredData(post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: `${siteUrl}/blog/${post.slug}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/blog/${post.slug}`,
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Panel PR", url: siteUrl },
    image: post.imageUrl
      ? [post.imageUrl]
      : [`${siteUrl}/opengraph-image`],
  };
}

function BlogPostContent({ post }) {
  const readingMinutes = estimateReadingMinutes(post.content);

  return (
    <article className="mx-auto max-w-[760px] px-6 py-14 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="transition-colors hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/blog" className="transition-colors hover:text-ink">
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li
            aria-current="page"
            className="line-clamp-1 max-w-[16rem] text-ink-secondary"
          >
            {post.title}
          </li>
        </ol>
      </nav>

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
          <time dateTime={post.publishedAt} className="text-brand">
            {formatDate(post.publishedAt)}
          </time>
          <span className="text-line-strong" aria-hidden="true">
            •
          </span>
          <span className="text-muted">{readingMinutes} min read</span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-[2.6rem]">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-secondary">
          {post.excerpt}
        </p>
        <div className="mt-7 flex items-center gap-3 border-y border-line py-4">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-brand-bg text-xs font-bold text-brand"
            aria-hidden="true"
          >
            {initialsFor(post.author)}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Written by
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {post.author}
            </p>
          </div>
        </div>
      </header>

      {post.imageUrl ? (
        <figure className="mt-9">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface-alt">
            <Image
              src={buildDeliveryUrl(post.imageUrl, { width: 1200, height: 675 })}
              alt={post.imageAlt || post.title}
              width={1200}
              height={675}
              unoptimized
              priority
              className="h-auto w-full object-cover"
            />
          </div>
          {post.imageAlt ? (
            <figcaption className="mt-3 text-center text-xs text-muted">
              {post.imageAlt}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <ArticleBody html={post.content} className="mt-9" />

      <div className="mt-14 rounded-3xl bg-brand-bg p-7 sm:p-9">
        <p className="font-display text-xl font-bold text-ink">
          Want to build your authority online?
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Explore how Panel PR helps people strengthen their knowledge panels
          and digital presence.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-brand-dark"
        >
          Explore Panel PR
        </Link>
      </div>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="text-sm text-muted">
          Published {formatDate(post.publishedAt)}
        </p>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          <span aria-hidden="true">←</span> All articles
        </Link>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleStructuredData(post)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
    </article>
  );
}

async function BlogPostData({ params }) {
  const post = await getPostFromParams(params);
  if (!post) notFound();
  if (post.redirectTo) permanentRedirect(`/blog/${post.redirectTo}`);

  return <BlogPostContent post={post} />;
}

function BlogPostLoading() {
  return (
    <div className="mx-auto max-w-[800px] px-6 py-24 text-sm text-muted">
      Loading article…
    </div>
  );
}

export default function BlogPostPage({ params }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[65vh] bg-page">
        <Suspense fallback={<BlogPostLoading />}>
          <BlogPostData params={params} />
        </Suspense>
      </main>
      <SiteFooter />
      <Suspense fallback={null}>
        <MetadataConnection />
      </Suspense>
    </>
  );
}

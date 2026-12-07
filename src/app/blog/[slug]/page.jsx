import { Suspense } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import ArticleBody from "@/components/ArticleBody";
import CloudinaryImage from "@/components/CloudinaryImage";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Skeleton from "@/components/ui/Skeleton";
import { getPublishedBlogPost } from "@/lib/admin/blog";
import { getPublicSiteSettings } from "@/lib/admin/site-settings";
import { initialsFor } from "@/lib/format";
import { getSiteUrl } from "@/lib/site-url";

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

function articleStructuredData(post, siteName) {
  const siteUrl = getSiteUrl();
  const postUrl = `${siteUrl}/blog/${post.slug}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${postUrl}/#article`,
        headline: post.title,
        description: post.excerpt,
        url: postUrl,
        mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        author: { "@type": "Person", name: post.author },
        publisher: { "@type": "Organization", name: siteName, url: `${siteUrl}/` },
        image: post.imageUrl ? [post.imageUrl] : [`${siteUrl}/opengraph-image`],
        wordCount: String(post.content ?? "")
          .replace(/<[^>]*>/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length,
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${postUrl}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
        ],
      },
    ],
  };
}

function BlogPostContent({ post, siteName }) {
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
        <h1 className="mt-4 text-balance break-words font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-[2.6rem]">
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
            <CloudinaryImage
              src={post.imageUrl}
              alt={post.imageAlt || post.title}
              width={1200}
              height={675}
              aspect={16 / 9}
              widths={[640, 960, 1200, 1600]}
              sizes="(min-width: 800px) 760px, 100vw"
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
          __html: JSON.stringify(articleStructuredData(post, siteName)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
    </article>
  );
}

async function BlogPostData({ params }) {
  const [post, settings] = await Promise.all([
    getPostFromParams(params),
    getPublicSiteSettings(),
  ]);
  if (!post) notFound();
  if (post.redirectTo) permanentRedirect(`/blog/${post.redirectTo}`);

  return <BlogPostContent post={post} siteName={settings.siteName} />;
}

function BlogPostLoading() {
  return (
    <div className="mx-auto max-w-[760px] px-6 py-14 sm:py-16" aria-busy="true">
      <span className="sr-only" role="status" aria-live="polite">
        Loading article
      </span>
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-8 h-3 w-32" />
      <Skeleton className="mt-4 h-10 w-full" />
      <Skeleton className="mt-3 h-10 w-3/4" />
      <Skeleton className="mt-5 h-5 w-2/3" />
      <Skeleton className="mt-7 h-16 w-full rounded-2xl" />
      <Skeleton className="mt-9 aspect-[16/9] w-full rounded-2xl" />
      <div className="mt-9 space-y-3">
        {[0, 1, 2, 3, 4, 5, 6].map((item) => (
          <Skeleton
            key={item}
            className={`h-4 w-full ${item % 3 === 2 ? "max-w-[78%]" : ""}`}
          />
        ))}
      </div>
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

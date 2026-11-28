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

function BlogPostContent({ post }) {
  return (
    <article className="mx-auto max-w-[800px] px-6 py-16 sm:py-24">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        <span aria-hidden="true">←</span> All articles
      </Link>
      <header className="mt-10 border-b border-line pb-9">
        <p className="text-sm font-semibold text-brand">
          {formatDate(post.publishedAt)}
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-secondary">
          {post.excerpt}
        </p>
        <p className="mt-6 text-sm text-muted">By {post.author}</p>
      </header>
      {post.imageUrl ? (
        <div className="mt-9 overflow-hidden rounded-2xl border border-line bg-surface-alt">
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

import { Suspense } from "react";
import Link from "next/link";
import CloudinaryImage from "@/components/CloudinaryImage";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Skeleton from "@/components/ui/Skeleton";
import { listPublishedBlogPosts } from "@/lib/admin/blog";

export const metadata = {
  title: "Blog | Panel PR",
  description:
    "Insights on personal branding, digital PR, and Google Knowledge Panels.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "The Panel PR blog",
    description:
      "Insights on personal branding, digital PR, and Google Knowledge Panels.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Panel PR blog",
    description:
      "Insights on personal branding, digital PR, and Google Knowledge Panels.",
    images: ["/opengraph-image"],
  },
};

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

async function BlogIndexContent() {
  const posts = await listPublishedBlogPosts();

  return (
    <div className="mx-auto max-w-[1080px] px-6 py-16 sm:py-24">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold text-brand">Ideas & insights</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-bold tracking-tight sm:text-5xl">
          The Panel PR blog
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-secondary">
          Practical perspectives on building authority, earning coverage, and
          strengthening your presence in search.
        </p>
      </header>

      {posts.length ? (
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg"
            >
              {post.imageUrl ? (
                <div className="aspect-[16/9] w-full bg-surface-alt">
                  <CloudinaryImage
                    src={post.imageUrl}
                    alt={post.imageAlt || post.title}
                    width={800}
                    height={450}
                    aspect={16 / 9}
                    widths={[400, 640, 800, 1080, 1280]}
                    sizes="(min-width: 1080px) 520px, (min-width: 768px) 45vw, 100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <p className="text-xs font-semibold tracking-wide text-brand uppercase">
                  {formatDate(post.publishedAt)}
                </p>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors hover:text-brand"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand hover:gap-3"
                >
                  Read article <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-3xl border border-dashed border-line bg-surface p-10 text-center">
          <h2 className="font-display text-xl font-bold">Articles coming soon</h2>
          <p className="mt-2 text-sm text-muted">
            Check back soon for new insights from Panel PR.
          </p>
        </div>
      )}
    </div>
  );
}

function BlogIndexSkeleton() {
  return (
    <div className="mx-auto max-w-[1080px] px-6 py-16 sm:py-24" aria-busy="true">
      <span className="sr-only" role="status" aria-live="polite">
        Loading articles
      </span>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-4 h-12 w-2/3 max-sm:w-full" />
      <Skeleton className="mt-4 h-5 w-1/2 max-sm:w-4/5" />
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="overflow-hidden rounded-3xl border border-line bg-surface">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="p-7 sm:p-8">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-4 h-7 w-4/5" />
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-3/4" />
              <Skeleton className="mt-7 h-4 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[65vh] bg-page">
        <Suspense fallback={<BlogIndexSkeleton />}>
          <BlogIndexContent />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

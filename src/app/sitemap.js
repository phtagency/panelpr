import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const buildDate = new Date();

  const entries = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1, lastModified: buildDate },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.8, lastModified: buildDate },
    {
      url: `${siteUrl}/google-knowledge-panel-service/`,
      changeFrequency: "monthly",
      priority: 0.9,
      lastModified: buildDate,
    },
    {
      url: `${siteUrl}/check-knowledge-panel`,
      changeFrequency: "monthly",
      priority: 0.9,
      lastModified: buildDate,
    },
    {
      url: `${siteUrl}/shovon-ahmed/`,
      changeFrequency: "monthly",
      priority: 0.7,
      lastModified: buildDate,
    },
  ];

  if (!hasMongoConfiguration()) return entries;

  try {
    const posts = await (await getMongoDb())
      .collection("blog_posts")
      .find(
        { status: "published" },
        { projection: { slug: 1, updatedAt: 1, publishedAt: 1 } },
      )
      .sort({ publishedAt: -1, _id: -1 })
      .limit(1000)
      .toArray();

    return [
      ...entries,
      ...posts.map((post) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        // Real edit timestamps tell crawlers what actually changed. Stamping
        // "now" on every request trains them to ignore the field.
        lastModified: post.updatedAt ?? post.publishedAt ?? buildDate,
        changeFrequency: "monthly",
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error("Sitemap could not load blog posts:", error);
    return entries;
  }
}

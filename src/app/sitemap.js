import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";

const baseUrl = "https://panelpr.com";

export default async function sitemap() {
  const entries = [
    { url: `${baseUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.7 },
    {
      url: `${baseUrl}/google-knowledge-panel-service/`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${baseUrl}/shovon-ahmed/`, changeFrequency: "monthly", priority: 0.6 },
  ].map((entry) => ({ ...entry, lastModified: new Date() }));

  if (!hasMongoConfiguration()) return entries;

  try {
    const posts = await (await getMongoDb())
      .collection("blog_posts")
      .find(
        { status: "published" },
        { projection: { slug: 1, updatedAt: 1, publishedAt: 1 } },
      )
      .sort({ publishedAt: -1 })
      .limit(1000)
      .toArray();

    return [
      ...entries,
      ...posts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: post.updatedAt ?? post.publishedAt ?? new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error("Sitemap could not load blog posts:", error);
    return entries;
  }
}

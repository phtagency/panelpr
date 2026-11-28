import "server-only";
import { connection } from "next/server";
import { getMongoDb, hasMongoConfiguration } from "@/lib/mongodb";

const staleDraftMs = 14 * 24 * 60 * 60 * 1000;
const accessRequestWindowMs = 14 * 24 * 60 * 60 * 1000;

const emptyMetrics = {
  counts: { published: 0, draft: 0 },
  users: 0,
  pendingRequests: 0,
  siteUpdatedAt: null,
  siteUpdatedBy: null,
  recentPosts: [],
  staleDraft: null,
};

export async function getOverviewMetrics(role = "admin") {
  if (!hasMongoConfiguration()) return emptyMetrics;

  // Mongo reads are not automatically treated as dynamic, so opt into
  // request-time rendering before touching the database.
  await connection();

  const db = await getMongoDb();
  const now = Date.now();
  const scope =
    role === "editor"
      ? { createdByRole: { $type: "string", $ne: "admin" } }
      : {};

  const [statusGroups, users, pendingRequests, settingsDocument, recentPosts, staleDraft] =
    await Promise.all([
      db
        .collection("blog_posts")
        .aggregate([
          { $match: scope },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ])
        .toArray(),
      db.collection("users").countDocuments(),
      db.collection("users").countDocuments({
        role: "user",
        lastLoginAt: { $gte: new Date(now - accessRequestWindowMs) },
      }),
      db
        .collection("site_settings")
        .findOne({ _id: "site" }, { projection: { updatedAt: 1, updatedBy: 1 } }),
      db
        .collection("blog_posts")
        .find(
          scope,
          { projection: { title: 1, slug: 1, status: 1, updatedAt: 1 } },
        )
        .sort({ updatedAt: -1 })
        .limit(5)
        .toArray(),
      db.collection("blog_posts").findOne(
        {
          ...scope,
          status: "draft",
          updatedAt: { $lt: new Date(now - staleDraftMs) },
        },
        { projection: { title: 1, updatedAt: 1 }, sort: { updatedAt: 1 } },
      ),
    ]);

  const counts = { published: 0, draft: 0 };
  for (const group of statusGroups) {
    if (group._id === "draft" || group._id === "published") {
      counts[group._id] = group.count;
    }
  }

  return {
    counts,
    users,
    pendingRequests,
    siteUpdatedAt: settingsDocument?.updatedAt?.toISOString?.() ?? null,
    siteUpdatedBy: settingsDocument?.updatedBy ?? null,
    recentPosts: recentPosts.map((post) => ({
      id: post._id.toString(),
      title: post.title,
      slug: post.slug,
      status: post.status,
      updatedAt: post.updatedAt?.toISOString?.() ?? null,
    })),
    staleDraft: staleDraft
      ? {
          title: staleDraft.title,
          updatedAt: staleDraft.updatedAt?.toISOString?.() ?? null,
        }
      : null,
  };
}

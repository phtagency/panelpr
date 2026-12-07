import "server-only";
import { ObjectId } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";
import {
  CLOUDINARY_FOLDER,
  isCloudinaryDeliveryUrl,
} from "@/lib/cloudinary/config";

const mediaCollection = "media_assets";
const maximumAltLength = 200;
const maximumNameLength = 200;
const maximumPublicIdLength = 300;
let mediaIndexPromise;

async function getMediaCollection() {
  const collection = (await getMongoDb()).collection(mediaCollection);

  if (!mediaIndexPromise) {
    mediaIndexPromise = collection
      .createIndexes([
        {
          key: { publicId: 1 },
          name: "unique_media_public_id",
          unique: true,
        },
        { key: { createdAt: -1 }, name: "media_by_recency" },
        { key: { createdByUid: 1 }, name: "media_by_owner" },
      ])
      .catch((error) => {
        mediaIndexPromise = null;
        throw error;
      });
  }

  await mediaIndexPromise;
  return collection;
}

export function toMediaAsset(document) {
  if (!document) return null;

  return {
    id: document._id.toString(),
    publicId: document.publicId,
    url: document.url,
    width: document.width,
    height: document.height,
    format: document.format,
    bytes: document.bytes,
    alt: document.alt ?? "",
    originalName: document.originalName ?? "",
    createdBy: document.createdBy ?? "",
    createdAt: document.createdAt?.toISOString?.() ?? null,
  };
}

export function validateMediaInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Submit an uploaded image." };
  }

  const { publicId, secureUrl, format, width, height, bytes, originalName, alt } =
    input;

  if (
    typeof publicId !== "string" ||
    !publicId.trim() ||
    publicId.length > maximumPublicIdLength ||
    !publicId.startsWith(`${CLOUDINARY_FOLDER}/`)
  ) {
    return { error: "The uploaded image is outside the media folder." };
  }

  if (typeof secureUrl !== "string" || !isCloudinaryDeliveryUrl(secureUrl)) {
    return { error: "The uploaded image URL is not a Cloudinary delivery URL." };
  }

  const parsedWidth = Number(width);
  const parsedHeight = Number(height);
  const parsedBytes = Number(bytes);

  if (
    !Number.isInteger(parsedWidth) ||
    !Number.isInteger(parsedHeight) ||
    parsedWidth <= 0 ||
    parsedHeight <= 0 ||
    parsedWidth > 20000 ||
    parsedHeight > 20000
  ) {
    return { error: "The uploaded image dimensions are not valid." };
  }

  if (!Number.isInteger(parsedBytes) || parsedBytes < 0 || parsedBytes > 50_000_000) {
    return { error: "The uploaded image size is not valid." };
  }

  return {
    asset: {
      publicId: publicId.trim(),
      url: secureUrl,
      format:
        typeof format === "string" && format.trim()
          ? format.trim().slice(0, 12)
          : "unknown",
      width: parsedWidth,
      height: parsedHeight,
      bytes: parsedBytes,
      alt: typeof alt === "string" ? alt.trim().slice(0, maximumAltLength) : "",
      originalName:
        typeof originalName === "string"
          ? originalName.trim().slice(0, maximumNameLength)
          : "",
    },
  };
}

export async function saveMediaAsset(asset, user) {
  const collection = await getMediaCollection();
  const now = new Date();

  await collection.updateOne(
    { publicId: asset.publicId },
    {
      $set: {
        ...asset,
        updatedAt: now,
        createdBy: user.email,
      },
      $setOnInsert: {
        createdByUid: user.uid,
        createdAt: now,
      },
    },
    { upsert: true },
  );

  const document = await collection.findOne({ publicId: asset.publicId });
  return toMediaAsset(document);
}

export async function listMediaAssets({
  limit = 60,
  query = "",
  cursor = null,
} = {}) {
  const collection = await getMediaCollection();
  const pageSize = Math.min(Math.max(Number(limit) || 60, 1), 100);
  const filter = {};

  if (typeof query === "string" && query.trim()) {
    const pattern = new RegExp(
      query.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [
      { alt: pattern },
      { originalName: pattern },
      { publicId: pattern },
    ];
  }

  const parsedCursor = decodeMediaCursor(cursor);
  if (parsedCursor) {
    filter.$and = [
      {
        $or: [
          { createdAt: { $lt: parsedCursor.createdAt } },
          { createdAt: parsedCursor.createdAt, _id: { $lt: parsedCursor.id } },
        ],
      },
    ];
  }

  const documents = await collection
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(pageSize + 1)
    .toArray();

  const assets = documents.slice(0, pageSize);
  const hasMore = documents.length > pageSize;
  const last = assets[assets.length - 1];

  return {
    assets: assets.map(toMediaAsset),
    hasMore,
    nextCursor:
      hasMore && last
        ? Buffer.from(
            JSON.stringify({
              createdAt: last.createdAt ? new Date(last.createdAt).toISOString() : null,
              id: last._id.toString(),
            }),
          ).toString("base64url")
        : null,
  };
}

function decodeMediaCursor(cursor) {
  if (typeof cursor !== "string" || !cursor) return null;

  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf-8"));
    if (typeof parsed?.id !== "string" || !ObjectId.isValid(parsed.id)) return null;
    if (!parsed.createdAt) return null;
    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) return null;
    return { createdAt, id: new ObjectId(parsed.id) };
  } catch {
    return null;
  }
}

export function canDeleteMediaAsset(user, asset) {
  return user.role === "admin" || asset.createdByUid === user.uid;
}

export async function findMediaAsset(id) {
  if (typeof id !== "string" || !ObjectId.isValid(id)) return null;

  const document = await (await getMediaCollection()).findOne({
    _id: new ObjectId(id),
  });

  if (!document) return null;

  return { ...toMediaAsset(document), createdByUid: document.createdByUid };
}

export async function deleteMediaAssetRecord(id) {
  if (typeof id !== "string" || !ObjectId.isValid(id)) return false;
  const result = await getMediaCollection().then((collection) =>
    collection.deleteOne({ _id: new ObjectId(id) }),
  );
  return result.deletedCount > 0;
}

export async function countMediaAssets() {
  return getMediaCollection().then((collection) => collection.countDocuments({}));
}

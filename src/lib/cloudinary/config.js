import "server-only";
import { createHash } from "node:crypto";

function parseCloudinaryUrl(value) {
  if (!value) return null;
  const match = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec(value.trim());
  if (!match) return null;

  return {
    apiKey: match[1],
    apiSecret: match[2],
    cloudName: match[3].replace(/\/+$/, ""),
  };
}

// Accept the single CLOUDINARY_URL form as well as the three separate keys.
const parsedUrl = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

export const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
  process.env.CLOUDINARY_CLOUD_NAME ||
  parsedUrl?.cloudName ||
  "";

const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY || parsedUrl?.apiKey || "";
const cloudinaryApiSecret =
  process.env.CLOUDINARY_API_SECRET || parsedUrl?.apiSecret || "";

export const CLOUDINARY_FOLDER = (
  process.env.CLOUDINARY_UPLOAD_FOLDER || "panelpr/blog"
)
  .replace(/^\/+|\/+$/g, "")
  .slice(0, 120);

export function getCloudinaryConfigurationIssue() {
  const missing = [
    ["a Cloudinary cloud name (CLOUDINARY_CLOUD_NAME or CLOUDINARY_URL)", CLOUDINARY_CLOUD_NAME],
    ["an API key (CLOUDINARY_API_KEY or CLOUDINARY_URL)", cloudinaryApiKey],
    ["an API secret (CLOUDINARY_API_SECRET or CLOUDINARY_URL)", cloudinaryApiSecret],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    return `Cloudinary is missing ${missing.join(", ")}.`;
  }

  return null;
}

function sign(params) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1").update(`${toSign}${cloudinaryApiSecret}`).digest("hex");
}

export function createUploadSignature() {
  const timestamp = Math.round(Date.now() / 1000);
  const params = { folder: CLOUDINARY_FOLDER, timestamp };

  return {
    timestamp,
    signature: sign(params),
    apiKey: cloudinaryApiKey,
    cloudName: CLOUDINARY_CLOUD_NAME,
    folder: CLOUDINARY_FOLDER,
  };
}

/**
 * Removes an asset from Cloudinary. Failures are logged and never block
 * deleting the library entry, so an orphaned CDN file cannot break the UI.
 */
export async function destroyCloudinaryAsset(publicId) {
  if (!publicId) return { ok: false, error: "A public ID is required." };

  const timestamp = Math.round(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: cloudinaryApiKey,
    signature: sign({ public_id: publicId, timestamp }),
  });

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(8000),
      },
    );
    const payload = await response.json().catch(() => ({}));

    if (!response.ok || payload.result === "error") {
      console.error("Cloudinary asset deletion failed:", payload?.error?.message);
      return { ok: false, error: payload?.error?.message ?? "Cloudinary rejected the request." };
    }

    return { ok: true, result: payload.result };
  } catch (error) {
    console.error("Cloudinary asset deletion failed:", error);
    return { ok: false, error: "Cloudinary could not be reached." };
  }
}

export function isCloudinaryDeliveryUrl(value) {
  if (typeof value !== "string") return false;
  return value.startsWith(
    `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/`,
  );
}

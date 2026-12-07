export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

export function isSafeImageUrl(value) {
  if (typeof value !== "string" || !value || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/**
 * Adds Cloudinary delivery transformations (resize + auto format/quality) by
 * editing the stored delivery URL. This works without exposing the cloud name
 * to the browser and lets the CDN generate resized copies on demand.
 */
export function buildDeliveryUrl(url, { width = 800, height = null, crop = "fill" } = {}) {
  if (typeof url !== "string" || !url) return "";

  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(
    url,
  );
  if (!match) return url;

  const [, base, rest] = match;
  const parts = [`c_${crop}`, `w_${width}`];
  if (height) parts.push(`h_${height}`);
  parts.push("q_auto", "f_auto");

  return `${base}${parts.join(",")}/${rest}`;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CLOUDINARY_UPLOAD_ORIGIN =
  /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;

/**
 * Builds a Cloudinary `srcset` so browsers download the smallest suitable
 * variant instead of one desktop-sized file. Returns `null` for URLs that are
 * not Cloudinary uploads (nothing to transform).
 */
export function buildImageSrcSet(
  url,
  { widths = [320, 480, 640, 960, 1280, 1600], crop = "fill", aspect = null } = {},
) {
  if (typeof url !== "string" || !CLOUDINARY_UPLOAD_ORIGIN.test(url)) return null;

  const candidates = widths
    .map((width) => Math.round(Number(width)))
    .filter((width) => Number.isFinite(width) && width > 0);

  if (!candidates.length) return null;

  const ratio = Number.isFinite(Number(aspect)) && Number(aspect) > 0 ? Number(aspect) : null;

  return candidates
    .map((width) => {
      const height = ratio ? Math.round(width / ratio) : null;
      return `${buildDeliveryUrl(url, { width, height, crop })} ${width}w`;
    })
    .join(", ");
}

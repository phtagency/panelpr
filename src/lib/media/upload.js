"use client";

import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  formatBytes,
} from "@/lib/cloudinary/shared";

export function validateImageFile(file) {
  if (!file) return "Choose an image file first.";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Use a JPEG, PNG, WebP, AVIF or GIF image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Images must be smaller than ${formatBytes(MAX_IMAGE_BYTES)}.`;
  }
  return null;
}

/**
 * Signed, direct-to-Cloudinary upload:
 * 1. ask our API for a short-lived signature,
 * 2. post the file straight to Cloudinary (no server body limits),
 * 3. register the resulting asset in the shared media library.
 */
export async function uploadImageFile(file, { alt = "" } = {}) {
  const fileError = validateImageFile(file);
  if (fileError) throw new Error(fileError);

  const signatureResponse = await fetch("/api/admin/media/signature", {
    credentials: "same-origin",
    cache: "no-store",
  });
  const signature = await signatureResponse.json().catch(() => ({}));
  if (!signatureResponse.ok) {
    throw new Error(signature.error || "Uploads are not available right now.");
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", signature.signature);
  form.append("folder", signature.folder);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
    { method: "POST", body: form },
  );
  const uploaded = await uploadResponse.json().catch(() => ({}));

  if (!uploadResponse.ok) {
    throw new Error(
      uploaded?.error?.message || "Cloudinary rejected the upload.",
    );
  }

  const saveResponse = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({
      asset: {
        publicId: uploaded.public_id,
        secureUrl: uploaded.secure_url,
        format: uploaded.format,
        width: uploaded.width,
        height: uploaded.height,
        bytes: uploaded.bytes,
        originalName: file.name,
        alt,
      },
    }),
  });
  const saved = await saveResponse.json().catch(() => ({}));

  if (!saveResponse.ok) {
    throw new Error(
      saved.error || "The image uploaded but could not be saved to the library.",
    );
  }

  return saved.asset;
}

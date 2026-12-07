import { buildDeliveryUrl, buildImageSrcSet } from "@/lib/cloudinary/shared";

/**
 * A plain `<img>` with a Cloudinary-generated `srcset`.
 *
 * `next/image` cannot build responsive candidates for an `unoptimized` remote
 * URL, so images were shipped at one desktop size. Cloudinary can resize on the
 * fly, so we ask the browser to pick the right variant — smaller downloads and a
 * better LCP on phones, with no extra server work.
 */
export default function CloudinaryImage({
  src,
  alt = "",
  width,
  height,
  aspect = null,
  sizes = "100vw",
  widths,
  crop = "fill",
  className = "",
  priority = false,
  ...props
}) {
  if (typeof src !== "string" || !src) return null;

  const srcSet = buildImageSrcSet(src, { widths, crop, aspect });
  const fallbackWidth = Array.isArray(widths) && widths.length ? widths[0] : width;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Cloudinary supplies the responsive candidates.
    <img
      src={buildDeliveryUrl(src, { width: fallbackWidth, height, crop })}
      srcSet={srcSet ?? undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={className}
      {...props}
    />
  );
}
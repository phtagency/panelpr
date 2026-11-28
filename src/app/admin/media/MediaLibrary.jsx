"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Copy, Image as ImageIcon, Search, Trash, Upload } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  buildDeliveryUrl,
  formatBytes,
} from "@/lib/cloudinary/shared";
import { uploadImageFile, validateImageFile } from "@/lib/media/upload";
import { formatRelativeTime } from "@/lib/format";

export default function MediaLibrary({ initialAssets, configured, issue }) {
  const toast = useToast();
  const [assets, setAssets] = useState(initialAssets);
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return assets;
    return assets.filter(
      (asset) =>
        asset.alt.toLowerCase().includes(search) ||
        asset.originalName.toLowerCase().includes(search),
    );
  }, [assets, query]);

  async function upload(file) {
    const fileError = validateImageFile(file);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    setUploading(true);
    try {
      const asset = await uploadImageFile(file);
      setAssets((current) => [asset, ...current]);
      toast.success("Image uploaded to the library.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error ? uploadError.message : "The upload failed.",
      );
    } finally {
      setUploading(false);
      setDragging(false);
    }
  }

  async function copyUrl(asset) {
    try {
      await navigator.clipboard.writeText(asset.url);
      toast.success("Image URL copied.");
    } catch {
      toast.error("Your browser blocked clipboard access.");
    }
  }

  async function deleteAsset() {
    if (!pendingDelete) return;
    setIsDeleting(true);

    try {
      const response = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: pendingDelete.id }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The image could not be deleted.");
      }

      setAssets((current) => current.filter((asset) => asset.id !== pendingDelete.id));
      toast.success(
        payload.cdnRemoved === false
          ? "Removed from the library. The CDN copy could not be deleted."
          : "Image deleted.",
      );
      setPendingDelete(null);
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "The image could not be deleted.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Content
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">
            Media library
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            One place for every image used on the site. Upload once, then reuse it
            in articles and as a post cover.
          </p>
        </div>
        <Badge tone={configured ? "success" : "warning"}>
          {assets.length} image{assets.length === 1 ? "" : "s"}
        </Badge>
      </header>

      {!configured ? (
        <div className="mt-6">
          <Alert tone="warning" title="Cloudinary is not configured">
            {issue || "Add the Cloudinary environment variables to enable uploads."}
          </Alert>
        </div>
      ) : null}

      {configured ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            const file = event.dataTransfer.files?.[0];
            if (file) upload(file);
          }}
          className={`mt-6 rounded-card border border-dashed p-6 text-center transition ${
            dragging ? "border-brand bg-brand/10" : "border-line bg-panel"
          }`}
        >
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand-light">
            <ImageIcon size={20} aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-ink">
            {uploading ? "Uploading…" : "Drop an image here"}
          </p>
          <p className="mt-1 text-xs text-muted">
            JPEG, PNG, WebP, AVIF or GIF · up to {formatBytes(MAX_IMAGE_BYTES)}
          </p>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-control bg-brand px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand-light">
            <Upload size={15} aria-hidden="true" />
            Choose a file
            <input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload(file);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      ) : null}

      <div className="mt-6 flex items-center gap-2 rounded-control border border-line bg-panel px-3 sm:max-w-sm">
        <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search images…"
          aria-label="Search images"
          disabled={!configured}
          className="search-input h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70 disabled:opacity-50"
        />
      </div>

      <div className="mt-5">
        {filtered.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((asset) => (
              <li key={asset.id}>
                <Card padded={false} className="overflow-hidden">
                  <div className="aspect-[4/3] bg-panel-raised">
                    <Image
                      src={buildDeliveryUrl(asset.url, { width: 640 })}
                      alt={asset.alt || "Library image"}
                      width={640}
                      height={480}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="truncate text-sm font-semibold text-ink">
                      {asset.alt || asset.originalName || "Untitled image"}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      {asset.width}×{asset.height} · {formatBytes(asset.bytes)} ·{" "}
                      {asset.format.toUpperCase()} · added{" "}
                      {formatRelativeTime(asset.createdAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Copy}
                        onClick={() => copyUrl(asset)}
                      >
                        Copy URL
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Trash}
                        onClick={() => setPendingDelete(asset)}
                        aria-label={`Delete ${asset.alt || asset.originalName || "image"}`}
                        className="text-muted hover:text-danger"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={ImageIcon}
            title={assets.length ? "No images match that search" : "The library is empty"}
            description={
              assets.length
                ? "Try a different name or clear the search."
                : configured
                  ? "Upload your first image to reuse it across the site."
                  : "Configure Cloudinary to start uploading images."
            }
            action={
              assets.length ? (
                <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              ) : null
            }
          />
        )}
      </div>

      <Dialog
        open={Boolean(pendingDelete)}
        onClose={() => {
          if (!isDeleting) setPendingDelete(null);
        }}
        title="Delete this image?"
        description="It is removed from Cloudinary and the library. Articles that already use it will show a broken image."
        tone="danger"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={deleteAsset} loading={isDeleting}>
              Delete image
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">
          “{pendingDelete?.alt || pendingDelete?.originalName || "This image"}” will be
          permanently deleted.
        </p>
      </Dialog>
    </div>
  );
}


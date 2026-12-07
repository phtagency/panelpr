"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Image as ImageIcon, Search, Upload } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import CloudinaryImage from "@/components/CloudinaryImage";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import Field from "@/components/ui/Field";
import Skeleton from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, formatBytes } from "@/lib/cloudinary/shared";
import { uploadImageFile, validateImageFile } from "@/lib/media/upload";

export default function MediaPickerDialog({
  open,
  onClose,
  onSelect,
  title = "Choose an image",
  description = "Pick an image from the library or upload a new one. Uploads are saved for reuse.",
  confirmLabel = "Use image",
}) {
  const toast = useToast();
  const altFieldId = useId();
  const [assets, setAssets] = useState([]);
  const [configured, setConfigured] = useState(true);
  const [issue, setIssue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const loadAssets = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/media?limit=100", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The media library could not be loaded.");
      }

      setAssets(payload.assets ?? []);
      setConfigured(payload.configured !== false);
      setIssue(payload.issue ?? "");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The media library could not be loaded.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    // Defer to the next task so the effect only schedules work instead of
    // setting state synchronously during the render commit.
    const timer = setTimeout(() => {
      loadAssets();
    }, 0);
    return () => clearTimeout(timer);
  }, [open, loadAssets]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return assets;
    return assets.filter(
      (asset) =>
        asset.alt.toLowerCase().includes(search) ||
        asset.originalName.toLowerCase().includes(search),
    );
  }, [assets, query]);

  function choose(asset) {
    setSelected(asset);
    setAlt(asset.alt ?? "");
  }

  async function upload(file) {
    const fileError = validateImageFile(file);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    setUploading(true);
    try {
      const asset = await uploadImageFile(file, { alt: alt || file.name });
      setAssets((current) => [asset, ...current]);
      choose(asset);
      toast.success("Image uploaded and saved to the library.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error ? uploadError.message : "The upload failed.",
      );
    } finally {
      setUploading(false);
      setDragging(false);
    }
  }

  function confirm() {
    if (!selected) return;
    onSelect({
      url: selected.url,
      publicId: selected.publicId,
      alt: alt.trim(),
      width: selected.width,
      height: selected.height,
    });
    setSelected(null);
    setAlt("");
    setQuery("");
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={confirm} disabled={!selected || uploading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {!configured ? (
          <Alert tone="warning" title="Cloudinary is not configured">
            {issue || "Add the Cloudinary environment variables to enable uploads."}
          </Alert>
        ) : (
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
            className={`rounded-control border border-dashed p-4 text-center transition ${
              dragging ? "border-brand bg-brand/10" : "border-line bg-panel-raised"
            }`}
          >
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-control border border-line bg-panel px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink">
              <Upload size={14} aria-hidden="true" />
              {uploading ? "Uploading…" : "Upload an image"}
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
            <p className="mt-2 text-[11px] text-muted">
              Drag and drop, or choose a file. JPEG, PNG, WebP, AVIF or GIF up to{" "}
              {formatBytes(MAX_IMAGE_BYTES)}.
            </p>
          </div>
        )}

        {error ? <Alert tone="danger">{error}</Alert> : null}

        {configured ? (
          <>
            <div className="flex items-center gap-2 rounded-control border border-line bg-page px-3">
              <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or alt text…"
                aria-label="Search the media library"
                className="search-input h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
              />
            </div>

            <div className="max-h-72 overflow-y-auto pr-1">
              {isLoading ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
                    <Skeleton key={item} className="aspect-[4/3] w-full rounded-lg" />
                  ))}
                </div>
              ) : filtered.length ? (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {filtered.map((asset) => {
                    const active = selected?.id === asset.id;
                    return (
                      <li key={asset.id}>
                        <button
                          type="button"
                          onClick={() => choose(asset)}
                          aria-pressed={active}
                          className={`group relative block w-full overflow-hidden rounded-lg border transition ${
                            active
                              ? "border-brand ring-2 ring-brand/40"
                              : "border-line hover:border-brand/40"
                          }`}
                        >
                          <span className="block aspect-[4/3] bg-panel-raised">
                            <CloudinaryImage
                              src={asset.url}
                              alt={asset.alt || "Library image"}
                              width={320}
                              height={240}
                              aspect={4 / 3}
                              widths={[200, 320, 480]}
                              sizes="(min-width: 640px) 22vw, 30vw"
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <span className="block truncate bg-panel px-2 py-1 text-left text-[10px] text-muted">
                            {asset.alt || asset.originalName || asset.format}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <EmptyState
                  icon={ImageIcon}
                  title={assets.length ? "No images match that search" : "No images yet"}
                  description={
                    assets.length
                      ? "Try a different name or clear the search."
                      : "Upload your first image — it will be available in every post."
                  }
                />
              )}
            </div>

            <Field
              id={altFieldId}
              label="Alt text"
              value={alt}
              onChange={setAlt}
              maxLength={200}
              help="Describe the image for screen readers and search engines."
              placeholder="Founder portrait at the office"
            />
          </>
        ) : null}
      </div>
    </Dialog>
  );
}
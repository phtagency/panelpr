"use client";

import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import MediaPickerDialog from "@/components/media/MediaPickerDialog";

export default function MediaPickerField({
  id,
  label,
  value,
  onChange,
  maxLength = 2048,
  optional = false,
}) {
  const [open, setOpen] = useState(false);
  const filename = value ? value.split("/").filter(Boolean).at(-1) : "";

  return (
    <div className="space-y-2">
      <Field
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        help="Choose from the media library or enter a secure HTTPS/site image URL."
        required={!optional}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => setOpen(true)}
        >
          <ImageIcon size={14} aria-hidden="true" />
          Choose image
        </Button>
        {filename ? (
          <span className="max-w-full truncate text-xs text-muted" title={value}>
            Selected: {filename}
          </span>
        ) : null}
      </div>
      <MediaPickerDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(asset) => onChange(asset.url)}
        title={`Choose ${label.toLowerCase()}`}
        confirmLabel="Use image"
      />
    </div>
  );
}

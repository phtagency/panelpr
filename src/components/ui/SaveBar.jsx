"use client";

import Button from "./Button";

export default function SaveBar({
  dirty = false,
  saving = false,
  savedLabel = null,
  onSave = null,
  onDiscard = null,
  saveLabel = "Save changes",
  disabled = false,
  children = null,
}) {
  const status = saving ? "Saving…" : dirty ? "Unsaved changes" : savedLabel || "All changes saved";

  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 border-t border-line bg-page/95 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          suppressHydrationWarning
          className="flex items-center gap-2 text-xs text-muted"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              saving ? "bg-warning" : dirty ? "bg-warning" : "bg-success"
            }`}
          />
          {status}
        </p>
        <div className="flex flex-wrap gap-2">
          {children ?? (
            <>
              {onDiscard ? (
                <Button variant="ghost" size="sm" onClick={onDiscard} disabled={!dirty || saving}>
                  Discard
                </Button>
              ) : null}
              <Button
                size="sm"
                onClick={onSave}
                loading={saving}
                disabled={!dirty || disabled || saving}
              >
                {saveLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

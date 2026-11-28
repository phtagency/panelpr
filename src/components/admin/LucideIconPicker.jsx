"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { LUCIDE_ICON_LIBRARY } from "@/lib/lucide-icons";

export default function LucideIconPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const icons = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search
      ? LUCIDE_ICON_LIBRARY.filter(
          ({ name, label }) =>
            name.toLowerCase().includes(search) ||
            label.toLowerCase().includes(search),
        )
      : LUCIDE_ICON_LIBRARY;
  }, [query]);

  const selected = LUCIDE_ICON_LIBRARY.find((icon) => icon.name === value);
  const SelectedIcon = selected?.Icon;

  return (
    <>
      <div>
        <p className="text-sm font-semibold text-ink">Icon</p>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-control border border-line bg-page p-3">
          <span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
            {SelectedIcon ? <SelectedIcon size={18} aria-hidden="true" /> : null}
            {selected?.label ?? "Choose a Lucide icon"}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setOpen(true)}
          >
            Browse icons
          </Button>
        </div>
      </div>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setQuery("");
        }}
        title="Choose an icon"
        description="Select from the shared Lucide icon library."
      >
        <div className="space-y-4">
          <label className="flex items-center gap-2 rounded-control border border-line bg-page px-3">
            <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search icons"
              aria-label="Search icons"
              className="search-input h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            />
          </label>

          <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
            {icons.map(({ name, label, Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                  setQuery("");
                }}
                className={`flex min-h-14 items-center gap-2 rounded-control border px-3 text-left text-xs transition ${
                  value === name
                    ? "border-brand bg-brand/10 text-ink"
                    : "border-line bg-page text-ink-secondary hover:border-brand/50 hover:text-ink"
                }`}
              >
                <Icon size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            ))}
            {!icons.length ? (
              <p className="col-span-full py-8 text-center text-sm text-muted">
                No matching icons.
              </p>
            ) : null}
          </div>
        </div>
      </Dialog>
    </>
  );
}

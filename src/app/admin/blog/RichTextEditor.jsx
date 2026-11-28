"use client";

import { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import Field from "@/components/ui/Field";
import MediaPickerDialog from "@/components/media/MediaPickerDialog";

function escapeText(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, "&quot;");
}

const markTools = [
  { command: "bold", label: "Bold", text: "B", className: "font-bold" },
  { command: "italic", label: "Italic", text: "I", className: "italic" },
  { command: "underline", label: "Underline", text: "U", className: "underline" },
];

const blockTools = [
  { value: "<h2>", label: "H2" },
  { value: "<h3>", label: "H3" },
  { value: "<p>", label: "Text" },
  { value: "<blockquote>", label: "Quote", icon: Quote },
];

const listTools = [
  { command: "insertUnorderedList", label: "Bulleted list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
];

const toolbarButtonClass =
  "grid min-h-9 w-9 place-items-center rounded-lg border border-transparent text-ink-secondary transition hover:border-line hover:bg-panel hover:text-brand";

const textButtonClass =
  "inline-flex min-h-9 items-center rounded-lg border border-transparent px-2.5 text-xs font-semibold text-ink-secondary transition hover:border-line hover:bg-panel hover:text-brand";

export default function RichTextEditor({ initialHtml, onChange }) {
  const editorRef = useRef(null);
  const initialRef = useRef(initialHtml);
  const [active, setActive] = useState({});
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [linkError, setLinkError] = useState("");
  const [mediaOpen, setMediaOpen] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialRef.current || "<p><br></p>";
    }
  }, []);

  useEffect(() => {
    function refreshActive() {
      if (!editorRef.current) return;
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      if (!editorRef.current.contains(selection.anchorNode)) return;

      try {
        setActive({
          bold: document.queryCommandState("bold"),
          italic: document.queryCommandState("italic"),
          underline: document.queryCommandState("underline"),
          insertUnorderedList: document.queryCommandState("insertUnorderedList"),
          insertOrderedList: document.queryCommandState("insertOrderedList"),
        });
      } catch {
        // queryCommandState is best-effort across browsers.
      }
    }

    document.addEventListener("selectionchange", refreshActive);
    return () => document.removeEventListener("selectionchange", refreshActive);
  }, []);

  function emitChange() {
    onChange(editorRef.current?.innerHTML ?? "");
  }

  function run(command, value) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    emitChange();
  }

  function insertLink() {
    const url = linkUrl.trim();
    if (!/^(https?:\/\/|mailto:)/i.test(url)) {
      setLinkError("Use a full address starting with https://, http:// or mailto:");
      return;
    }

    editorRef.current?.focus();
    const selection = window.getSelection();
    const hasSelection = selection && String(selection).trim().length > 0;

    if (hasSelection) {
      document.execCommand("createLink", false, url);
    } else {
      const label = escapeText(linkText.trim() || url);
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapeAttribute(url)}">${label}</a>`,
      );
    }

    emitChange();
    setLinkOpen(false);
    setLinkUrl("");
    setLinkText("");
    setLinkError("");
  }

  function insertImage(media) {
    if (!media?.url) return;

    const alt = media.alt || "";
    editorRef.current?.focus();
    document.execCommand(
      "insertHTML",
      false,
      `<figure><img src="${escapeAttribute(media.url)}" alt="${escapeAttribute(alt)}" loading="lazy">${
        alt ? `<figcaption>${escapeText(alt)}</figcaption>` : ""
      }</figure><p><br></p>`,
    );
    emitChange();
    setMediaOpen(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">Article content</span>
        <span className="text-[11px] text-muted">Formatting is cleaned on save</span>
      </div>

      <div className="mt-2 overflow-hidden rounded-control border border-line bg-page focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        <div
          aria-label="Formatting toolbar"
          className="flex flex-wrap gap-1 border-b border-line bg-panel-raised p-2"
        >
          {markTools.map((tool) => (
            <button
              key={tool.command}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={Boolean(active[tool.command])}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => run(tool.command)}
              className={`grid min-h-9 w-9 place-items-center rounded-lg border text-xs transition ${
                active[tool.command]
                  ? "border-brand/40 bg-brand/15 text-brand-light"
                  : "border-transparent text-ink-secondary hover:border-line hover:bg-panel hover:text-brand"
              } ${tool.className ?? ""}`}
            >
              {tool.text}
            </button>
          ))}

          <span className="mx-1 w-px self-stretch bg-line" aria-hidden="true" />

          {blockTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.value}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run("formatBlock", tool.value)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-semibold text-ink-secondary transition hover:border-line hover:bg-panel hover:text-brand"
              >
                {Icon ? <Icon size={14} aria-hidden="true" /> : null}
                {tool.label}
              </button>
            );
          })}

          {listTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.command}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                aria-pressed={Boolean(active[tool.command])}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(tool.command)}
                className={`grid min-h-9 w-9 place-items-center rounded-lg border transition ${
                  active[tool.command]
                    ? "border-brand/40 bg-brand/15 text-brand-light"
                    : "border-transparent text-ink-secondary hover:border-line hover:bg-panel hover:text-brand"
                }`}
              >
                <Icon size={15} aria-hidden="true" />
              </button>
            );
          })}

          <button
            type="button"
            title="Divider"
            aria-label="Insert divider"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("insertHorizontalRule")}
            className={toolbarButtonClass}
          >
            <Minus size={15} aria-hidden="true" />
          </button>

          <span className="mx-1 w-px self-stretch bg-line" aria-hidden="true" />

          <button
            type="button"
            title="Insert link"
            aria-label="Insert link"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setLinkOpen(true)}
            className={textButtonClass}
          >
            Link
          </button>
          <button
            type="button"
            title="Insert image"
            aria-label="Insert image"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setMediaOpen(true)}
            className={toolbarButtonClass}
          >
            <ImageIcon size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            title="Undo"
            aria-label="Undo"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("undo")}
            className={toolbarButtonClass}
          >
            <Undo2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            title="Redo"
            aria-label="Redo"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("redo")}
            className={toolbarButtonClass}
          >
            <Redo2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            title="Clear formatting"
            aria-label="Clear formatting"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("removeFormat")}
            className={textButtonClass}
          >
            Clear
          </button>
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Article content"
          aria-multiline="true"
          onInput={emitChange}
          onBlur={emitChange}
          className="min-h-[320px] px-4 py-4 text-sm leading-7 text-ink outline-none [&_a]:text-brand [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-brand/30 [&_blockquote]:pl-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_hr]:my-6 [&_hr]:border-line [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
        />
      </div>

      <Dialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="Insert link"
        description="Select text first to turn it into a link, or add a label below."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setLinkOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={insertLink}>
              Insert link
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field
            id="link-url"
            label="Link URL"
            value={linkUrl}
            onChange={(value) => {
              setLinkUrl(value);
              setLinkError("");
            }}
            placeholder="https://example.com"
            error={linkError}
            required
          />
          <Field
            id="link-text"
            label="Link text"
            value={linkText}
            onChange={setLinkText}
            help="Only used when no text is selected in the editor."
          />
        </div>
      </Dialog>

      <MediaPickerDialog
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={insertImage}
        title="Insert an image"
        confirmLabel="Insert image"
      />
    </div>
  );
}


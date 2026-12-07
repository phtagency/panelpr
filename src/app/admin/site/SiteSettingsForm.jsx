"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import Alert from "@/components/ui/Alert";
import AccessibleTabs from "@/components/admin/AccessibleTabs";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import SaveBar from "@/components/ui/SaveBar";
import { useToast } from "@/components/ui/Toast";
import HomeContentEditor from "./HomeContentEditor";
import {
  SITE_SETTING_LIMITS,
  SITE_SETTING_RECOMMENDATIONS,
  isValidLogoUrl,
} from "@/lib/admin/site-settings-shared";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

const sections = [
  { id: "identity", label: "Identity" },
  { id: "homepage", label: "Homepage" },
  { id: "seo", label: "SEO & metadata" },
];

function logoPreviewSource(value) {
  return isValidLogoUrl(value) ? value : "/images/logo-icon.png";
}

function SectionHeading({ id, title, description }) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      <span id={id} className="block h-0 scroll-mt-24" aria-hidden="true" />
    </div>
  );
}

export default function SiteSettingsForm({ initialSettings, updatedAt, updatedBy }) {
  const toast = useToast();
  const [settings, setSettings] = useState(initialSettings);
  const [baseline, setBaseline] = useState(initialSettings);
  const [savedAt, setSavedAt] = useState(updatedAt);
  const [savedBy, setSavedBy] = useState(updatedBy);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [activeSection, setActiveSection] = useState("identity");

  const dirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(baseline),
    [settings, baseline],
  );

  const errors = useMemo(() => {
    const next = {};
    for (const [key, value] of Object.entries(settings)) {
      if (!String(value).trim()) next[key] = "This field is required.";
    }
    if (!isValidLogoUrl(settings.logoUrl)) {
      next.logoUrl = "Use a site path such as /images/logo.png or a secure https:// URL.";
    }
    return next;
  }, [settings]);

  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function update(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function save() {
    setShowErrors(true);
    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ settings }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Site settings could not be saved.");
      }

      setSettings(payload.settings);
      setBaseline(payload.settings);
      setSavedAt(payload.updatedAt ?? new Date().toISOString());
      setSavedBy(payload.updatedBy ?? null);
      setShowErrors(false);
      toast.success("Site content saved. Public pages will refresh shortly.");
    } catch (saveError) {
      const message =
        saveError instanceof Error && saveError.message
          ? saveError.message
          : "Site settings could not be saved. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  const savedLabel = savedAt
    ? `Saved ${formatRelativeTime(savedAt)}${savedBy ? ` by ${savedBy}` : ""}`
    : "All changes saved";

  const titleTooLong =
    settings.browserTitle.length > SITE_SETTING_RECOMMENDATIONS.browserTitle;
  const descriptionTooLong =
    settings.metaDescription.length > SITE_SETTING_RECOMMENDATIONS.metaDescription;

  return (
    <div className="max-w-4xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Site
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">
            Site content
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Brand, homepage copy and search metadata in one place. Everything is
            published together when you save.
          </p>
          <p className="mt-2 text-xs text-muted">
            {savedAt
              ? `Last saved ${formatDateTime(savedAt)}${savedBy ? ` by ${savedBy}` : ""}`
              : "Nothing saved yet — these are the built-in defaults."}
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink"
        >
          <ExternalLink size={14} aria-hidden="true" />
          View homepage
        </Link>
      </header>

      <AccessibleTabs
        id="site-settings"
        label="Site content categories"
        tabs={sections}
        value={activeSection}
        onChange={setActiveSection}
        className="mt-6 flex flex-wrap gap-2"
      />

      {error ? (
        <div className="mt-5">
          <Alert tone="danger" title="Changes not saved">
            {error}
          </Alert>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        <div
          id="site-settings-panel-identity"
          role="tabpanel"
          aria-labelledby="site-settings-tab-identity"
          hidden={activeSection !== "identity"}
          tabIndex={activeSection === "identity" ? 0 : -1}
        >
          {activeSection === "identity" ? (
            <Card>
              <SectionHeading
                id="identity"
                title="Site identity"
                description="The name and logo used in the header, footer and browser metadata."
              />

              <div className="mb-5 flex items-center gap-4 rounded-control border border-line bg-panel-raised p-4">
                <Image
                  src={logoPreviewSource(settings.logoUrl)}
                  alt={`${settings.siteName || "Site"} logo preview`}
                  width={52}
                  height={52}
                  unoptimized
                  className="rounded-xl"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {settings.siteName || "Untitled site"}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Preview — this is how the logo appears in the site header.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="siteName"
                  label="Site name"
                  value={settings.siteName}
                  onChange={(value) => update("siteName", value)}
                  maxLength={SITE_SETTING_LIMITS.siteName}
                  recommended={SITE_SETTING_RECOMMENDATIONS.siteName}
                  error={showErrors ? errors.siteName : undefined}
                  required
                />
                <Field
                  id="logoUrl"
                  label="Logo image URL"
                  value={settings.logoUrl}
                  onChange={(value) => update("logoUrl", value)}
                  maxLength={SITE_SETTING_LIMITS.logoUrl}
                  help="A path inside the public folder or a secure HTTPS image URL."
                  error={showErrors ? errors.logoUrl : undefined}
                  required
                />
              </div>
            </Card>
          ) : null}
        </div>

        <div
          id="site-settings-panel-homepage"
          role="tabpanel"
          aria-labelledby="site-settings-tab-homepage"
          hidden={activeSection !== "homepage"}
          tabIndex={activeSection === "homepage" ? 0 : -1}
        >
          {activeSection === "homepage" ? (
            <Card>
              <SectionHeading
                id="homepage"
                title="Homepage"
                description="Edit every homepage section, its copy and repeatable content. The hero heading has a dark line and a gradient line."
              />
              <HomeContentEditor
                content={settings.homeContent}
                onChange={(homeContent) =>
                  setSettings((current) => ({ ...current, homeContent }))
                }
              />
            </Card>
          ) : null}
        </div>

        <div
          id="site-settings-panel-seo"
          role="tabpanel"
          aria-labelledby="site-settings-tab-seo"
          hidden={activeSection !== "seo"}
          tabIndex={activeSection === "seo" ? 0 : -1}
        >
          {activeSection === "seo" ? (
            <Card>
              <SectionHeading
                id="seo"
                title="SEO & metadata"
                description="How the homepage appears in search results and when shared on social media."
              />

              <div className="space-y-4">
                <Field
                  id="browserTitle"
                  label="Browser and search title"
                  value={settings.browserTitle}
                  onChange={(value) => update("browserTitle", value)}
                  maxLength={SITE_SETTING_LIMITS.browserTitle}
                  recommended={SITE_SETTING_RECOMMENDATIONS.browserTitle}
                  error={showErrors ? errors.browserTitle : undefined}
                  help="Keep it under 60 characters so search results are not truncated."
                  required
                />
                <Field
                  id="metaDescription"
                  label="Meta description"
                  value={settings.metaDescription}
                  onChange={(value) => update("metaDescription", value)}
                  maxLength={SITE_SETTING_LIMITS.metaDescription}
                  recommended={SITE_SETTING_RECOMMENDATIONS.metaDescription}
                  multiline
                  rows={3}
                  error={showErrors ? errors.metaDescription : undefined}
                  help="Around 160 characters reads best in search results."
                  required
                />
              </div>

              {titleTooLong || descriptionTooLong ? (
                <div className="mt-4">
                  <Alert tone="warning" title="Longer than recommended">
                    Search engines usually truncate titles after{" "}
                    {SITE_SETTING_RECOMMENDATIONS.browserTitle} characters and
                    descriptions after {SITE_SETTING_RECOMMENDATIONS.metaDescription}.
                  </Alert>
                </div>
              ) : null}

              <div className="mt-5 grid gap-3 lg:grid-cols-2">
                <div className="rounded-control border border-line bg-panel-raised p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Search result preview
                  </p>
                  <p className="mt-3 text-xs text-muted">https://panelpr.com</p>
                  <p className="mt-0.5 text-base font-medium text-info">
                    {settings.browserTitle || "Your page title"}
                  </p>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-secondary">
                    {settings.metaDescription || "Your meta description"}
                  </p>
                </div>

                <div className="rounded-control border border-line bg-panel-raised p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Social card preview
                  </p>
                  <div className="mt-3 overflow-hidden rounded-lg border border-line bg-page">
                    <div className="flex aspect-[1.91/1] flex-col justify-end bg-[linear-gradient(135deg,rgb(124_58_237_/_0.35),rgb(10_13_19_/_0.9))] p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
                        panelpr.com
                      </p>
                      <p className="mt-1 line-clamp-2 font-display text-sm font-bold leading-snug text-white">
                        {settings.browserTitle || "Your page title"}
                      </p>
                    </div>
                    <div className="border-t border-line px-3 py-2">
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-muted">
                        {settings.metaDescription || "Your meta description"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      <SaveBar
        dirty={dirty}
        saving={isSaving}
        savedLabel={savedLabel}
        onSave={save}
        onDiscard={() => {
          setSettings(baseline);
          setShowErrors(false);
          setError("");
        }}
        saveLabel="Save site content"
      />
    </div>
  );
}


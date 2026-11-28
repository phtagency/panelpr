"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const AdminBlog = dynamic(() => import("./AdminBlog"), {
  loading: () => <p className="text-sm text-muted">Loading the blog editor…</p>,
});
const AdminUsers = dynamic(() => import("./AdminUsers"), {
  loading: () => <p className="text-sm text-muted">Loading user management…</p>,
});

const navigation = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "identity", label: "Site identity", icon: "layers" },
  { id: "homepage", label: "Homepage", icon: "home" },
  { id: "seo", label: "SEO & metadata", icon: "search" },
  { id: "blog", label: "Blog posts", icon: "edit" },
  { id: "integrations", label: "Integrations", icon: "settings" },
  { id: "users", label: "User management", icon: "users" },
];

const initialSettings = {
  siteName: "Panel PR",
  logoUrl: "/images/logo-icon.png",
  heroTitle: "Your Name Deserves a Knowledge Panel.",
  heroDescription:
    "Panel PR builds your Google Knowledge Panel and amplifies your authority with Digital PR placements in top-tier publications — so when people search your name, they see credibility.",
  browserTitle: "Panel PR | Google Knowledge Panel & Digital PR Agency",
  metaDescription:
    "Panel PR builds Google Knowledge Panels and places Digital PR in top-tier publications. 500+ Knowledge Panels delivered. Founded by Shovon Ahmed in 2024. Plans from $499.",
};

function getLogoPreviewSource(value) {
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("..")
  ) {
    return value;
  }

  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) {
      return value;
    }
  } catch {
    return "/images/logo-icon.png";
  }

  return "/images/logo-icon.png";
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.4Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.2c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.1H5.9v5.4A20.4 20.4 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 27.7a12.3 12.3 0 0 1 0-7.4v-5.4H5.9a20.3 20.3 0 0 0 0 18.2l6.9-5.4Z"
      />
      <path
        fill="#EA4335"
        d="M24 12.2c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6.1 29.5 4 24 4A20.4 20.4 0 0 0 5.9 14.9l6.9 5.4c1.6-4.6 6-8.1 11.2-8.1Z"
      />
    </svg>
  );
}

function Field({ id, label, value, onChange, help, multiline = false }) {
  const controlClass =
    "mt-2 w-full rounded-xl border border-line bg-page px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className={`${controlClass} resize-y`}
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={controlClass}
        />
      )}
      {help ? <p className="mt-2 text-xs leading-relaxed text-muted">{help}</p> : null}
    </div>
  );
}

function SaveNotice({
  onSave,
  isLoading,
  isSaving,
  isReady,
  error,
  isSaved,
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/10 p-4">
      <div>
        <p className="text-sm font-semibold text-ink">
          {isSaved ? "Changes saved" : "MongoDB-backed settings"}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
          Changes are saved to the site settings and published across the site.
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-xs font-medium text-red-800">
            {error}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onSave}
        disabled={!isReady || isLoading || isSaving}
        className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Loading settings…" : isSaving ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}

function Overview({ user, onNavigate }) {
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-brand">
            Workspace overview
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Welcome back, {user.name?.split(" ")[0] || "Admin"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Manage your site identity and content from one place.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-mint/20 bg-mint-bg px-3 py-1.5 text-xs font-semibold text-mint">
          <span className="h-2 w-2 rounded-full bg-mint" />
          Admin session active
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 max-[700px]:grid-cols-1">
        {[
          ["3", "Published pages", "Homepage, service, founder"],
          ["2", "Service packages", "Basic and Advanced"],
          ["Connected", "Sign-in provider", "Google via Firebase"],
        ].map(([value, label, detail]) => (
          <article
            key={label}
            className="rounded-2xl border border-line bg-surface p-5"
          >
            <p className="font-display text-2xl font-bold text-ink">{value}</p>
            <p className="mt-2 text-sm font-semibold">{label}</p>
            <p className="mt-1 text-xs text-muted">{detail}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-[1fr_0.8fr] gap-5 max-[850px]:grid-cols-1">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                Website controls
              </h2>
              <p className="mt-1 text-sm text-muted">
                Choose an area to manage the live site settings.
              </p>
            </div>
            <Image
              src="/images/logo-icon.png"
              alt="Panel PR logo"
              width={44}
              height={44}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-3">
            {[
              ["identity", "Site identity", "Title, brand name and logo"],
              ["homepage", "Homepage content", "Hero copy and primary action"],
              ["seo", "SEO & metadata", "Browser title and description"],
              ["blog", "Blog posts", "Write and publish articles"],
            ].map(([id, title, description]) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="flex w-full items-center justify-between rounded-xl border border-line-light p-4 text-left transition-colors hover:border-brand/40 hover:bg-page"
              >
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="mt-1 block text-xs text-muted">
                    {description}
                  </span>
                </span>
                <span aria-hidden="true" className="text-lg text-brand">
                  →
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <p className="text-sm font-semibold text-brand">Setup status</p>
          <h2 className="mt-2 font-display text-xl font-bold">
            Authentication is ready
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Your session and active administrator record are verified on the
            server.
          </p>
          <div className="mt-6 space-y-3">
            {[
              ["Google sign-in", true],
              ["MongoDB administrator record", true],
              ["Database persistence", true],
            ].map(([label, complete]) => (
              <div
                key={label}
                className="flex items-center justify-between border-t border-line-light pt-3 text-sm"
              >
                <span className="text-ink-secondary">{label}</span>
                <span
                  className={`font-semibold ${complete ? "text-mint" : "text-accent-dark"}`}
                >
                  {complete ? "Ready" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default function AdminPortal({ configurationIssue }) {
  const router = useRouter();
  const { user, login, logout } = useAuth();
  const [activePanel, setActivePanel] = useState(
    user?.role === "editor" ? "blog" : "overview",
  );
  const [settings, setSettings] = useState(initialSettings);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);
  const [isSettingsReady, setIsSettingsReady] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (
      user?.role !== "admin" ||
      !["identity", "homepage", "seo"].includes(activePanel) ||
      isSettingsReady
    ) {
      return undefined;
    }

    const controller = new AbortController();
    async function loadSettings() {
      setIsSettingsLoading(true);
      setIsSettingsReady(false);
      setSettingsError("");

      try {
        const response = await fetch("/api/admin/settings", {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error("Settings request failed.");
        }
        setSettings(payload.settings);
        setIsSettingsReady(true);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSettingsError(
            "We couldn't load your site settings. Please try again later.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsSettingsLoading(false);
      }
    }

    loadSettings();
    return () => controller.abort();
  }, [activePanel, isSettingsReady, user?.role, user?.uid]);

  function updateSetting(name, value) {
    setSettingsSaved(false);
    setSettings((current) => ({ ...current, [name]: value }));
  }

  async function saveSettings() {
    setSettingsError("");
    setSettingsSaved(false);
    setIsSavingSettings(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ settings }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error("Settings request failed.");
      }

      setSettings(payload.settings);
      setSettingsSaved(true);
    } catch (error) {
      setSettingsError(
        "We couldn't save your changes. Please try again later.",
      );
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function signInWithGoogle() {
    setErrorMessage("");
    setIsSigningIn(true);

    try {
      const [
        { getFirebaseClientAuth },
        {
          GoogleAuthProvider,
          inMemoryPersistence,
          setPersistence,
          signInWithPopup,
          signOut,
        },
      ] = await Promise.all([
        import("@/lib/firebase/client"),
        import("@firebase/auth"),
      ]);

      const auth = getFirebaseClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      await signOut(auth);
      const session = await login(idToken);
      if (!session.success) {
        if (session.code === "ROLE_REQUIRED") {
          router.push("/admin/404");
          return;
        }
        setErrorMessage(session.error);
        return;
      }

      setActivePanel(session.user.role === "editor" ? "blog" : "overview");
      router.refresh();
    } catch {
      setErrorMessage(
        "We couldn't complete sign-in. Please try again or contact the site administrator.",
      );
    } finally {
      setIsSigningIn(false);
    }
  }

  async function signOut() {
    setErrorMessage("");
    setIsSigningOut(true);

    try {
      const result = await logout();
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    } catch {
      setErrorMessage(
        "We couldn't sign you out completely. Please refresh the page and try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  if (!user) {
    return (
      <main className="grid min-h-screen bg-page lg:grid-cols-[1fr_0.9fr]">
        <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-brand-light p-8 text-white sm:p-12 lg:min-h-screen lg:p-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgb(255_255_255_/_0.16),transparent_35%)]" />
          <Link
            href="/"
            className="relative inline-flex w-fit items-center gap-3"
          >
            <Image
              src="/images/logo-icon.png"
              alt=""
              width={42}
              height={42}
              className="rounded-xl"
            />
            <span className="font-display text-xl font-bold">Panel PR</span>
          </Link>
          <div className="relative my-12 max-w-xl">
            <p className="mb-4 text-sm font-semibold tracking-[0.16em] text-white/70 uppercase">
              Admin workspace
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.03] font-extrabold tracking-[-0.04em]">
              Your site, under your control.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
              Update your brand, homepage content and search appearance from
              one secure workspace.
            </p>
            <div className="mt-10 grid max-w-lg gap-3 sm:grid-cols-3">
              {[
                ["01", "Brand control", "Keep your identity consistent."],
                ["02", "Search ready", "Shape how people find you."],
                ["03", "Secure access", "Private tools for your team."],
              ].map(([number, title, description]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                >
                  <p className="text-xs font-semibold tracking-[0.14em] text-white/50">
                    {number}
                  </p>
                  <p className="mt-5 text-sm font-semibold text-white">
                    {title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/65">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-sm text-white/65">
            Private access for authorized Panel PR administrators.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-16 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <Image
                src="/images/logo-icon.png"
                alt="Panel PR"
                width={48}
                height={48}
                className="rounded-xl"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-brand">Welcome back</p>
              <span className="inline-flex items-center gap-2 rounded-full bg-mint-bg px-3 py-1.5 text-[11px] font-semibold text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                Private workspace
              </span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
              Sign in to your dashboard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Continue with Google. Your account is saved automatically; an
              administrator can grant dashboard access when needed.
            </p>

            {configurationIssue ? (
              <div
                role="status"
                className="mt-7 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm leading-relaxed text-ink-secondary"
              >
                <p className="font-semibold text-ink">
                  Admin sign-in is temporarily unavailable
                </p>
                <p className="mt-1">
                  Please try again later or contact the site administrator for
                  help.
                </p>
              </div>
            ) : null}

            {errorMessage ? (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMessage}
              </p>
            ) : null}

            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={Boolean(configurationIssue) || isSigningIn}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand/40 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleMark />
              {isSigningIn ? "Connecting to Google…" : "Continue with Google"}
            </button>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-surface-alt p-4">
              <span className="mt-0.5 text-brand" aria-hidden="true">
                ◈
              </span>
              <p className="text-xs leading-relaxed text-muted">
                If your account does not have dashboard access yet, we’ll show
                you how to request it.
              </p>
            </div>
            <Link
              href="/"
              className="mt-8 inline-flex text-sm font-medium text-muted transition-colors hover:text-brand"
            >
              ← Back to panelpr.com
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const visibleNavigation =
    user.role === "admin"
      ? navigation
      : navigation.filter((item) => item.id === "blog");
  const activeNavigation =
    visibleNavigation.find((item) => item.id === activePanel) ??
    visibleNavigation[0];
  const setField = (name) => (value) => updateSetting(name, value);

  return (
    <main className="min-h-screen bg-page text-ink">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-[260px] shrink-0 border-r border-line bg-surface px-5 py-6 lg:flex lg:flex-col">
          <Link href="/" className="mb-10 flex items-center gap-3 px-2">
            <Image
              src="/images/logo-icon.png"
              alt=""
              width={38}
              height={38}
              className="rounded-xl"
            />
            <span>
              <span className="block font-display text-lg font-bold">
                Panel PR
              </span>
              <span className="block text-[11px] text-muted">
                SITE CONTROL
              </span>
            </span>
          </Link>

          <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.14em] text-muted uppercase">
            Workspace
          </p>
          <nav aria-label="Admin navigation" className="space-y-1">
            {visibleNavigation.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActivePanel(id)}
                aria-current={activePanel === id ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  activePanel === id
                    ? "bg-brand/10 text-brand"
                    : "text-ink-secondary hover:bg-page hover:text-ink"
                }`}
              >
                <span className="w-5 text-center" aria-hidden="true">
                  {icon === "grid"
                    ? "▦"
                    : icon === "layers"
                      ? "◫"
                      : icon === "home"
                        ? "⌂"
                        : icon === "search"
                          ? "⌕"
                          : icon === "edit"
                            ? "✎"
                            : icon === "users"
                              ? "♙"
                              : "⚙"}
                </span>
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-line bg-page p-4">
            <p className="text-xs font-semibold">
              {user.role === "admin" ? "Need help?" : "Content workspace"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {user.role === "admin"
                ? "Site settings are stored and published through MongoDB."
                : "Manage blog posts from this workspace."}
            </p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex min-h-[76px] items-center justify-between gap-4 border-b border-line bg-surface px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo-icon.png"
                alt=""
                width={34}
                height={34}
                className="rounded-lg lg:hidden"
              />
              <div>
                <p className="text-xs text-muted">Panel PR / Admin</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {activeNavigation.label}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-muted">
                  {user.email} · {user.role}
                </p>
              </div>
              <div
                className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 font-semibold text-brand"
                aria-label={`Signed in as ${user.email}`}
              >
                {user.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
              <button
                type="button"
                onClick={signOut}
                disabled={isSigningOut}
                className="rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
              >
                {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </header>

          <div className="border-b border-line bg-surface px-5 py-3 lg:hidden">
            <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto">
              {visibleNavigation.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActivePanel(id)}
                  aria-current={activePanel === id ? "page" : undefined}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold ${
                    activePanel === id
                      ? "bg-brand text-white"
                      : "bg-page text-ink-secondary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="mx-5 mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-8"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="mx-auto max-w-[1160px] p-5 sm:p-8">
            {activePanel === "overview" ? (
              <Overview user={user} onNavigate={setActivePanel} />
            ) : null}

            {activePanel === "identity" ? (
              <section className="max-w-3xl">
                <div className="mb-8">
                  <p className="text-sm font-semibold text-brand">
                    Brand settings
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold">
                    Site identity
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Control the name and visual identity shown across the site.
                  </p>
                </div>
                <div className="space-y-6 rounded-2xl border border-line bg-surface p-6">
                  <div className="flex items-center gap-4 rounded-xl bg-page p-4">
                    <Image
                      src={getLogoPreviewSource(settings.logoUrl)}
                      alt={`${settings.siteName} logo preview`}
                      width={56}
                      height={56}
                      className="rounded-xl"
                      unoptimized
                    />
                    <div>
                      <p className="text-sm font-semibold">{settings.siteName}</p>
                      <p className="mt-1 text-xs text-muted">
                        The site header and browser metadata use the saved brand
                        settings.
                      </p>
                    </div>
                  </div>
                  <Field
                    id="site-name"
                    label="Site name"
                    value={settings.siteName}
                    onChange={setField("siteName")}
                  />
                  <Field
                    id="logo-url"
                    label="Logo image URL"
                    value={settings.logoUrl}
                    onChange={setField("logoUrl")}
                    help="A hosted image URL or a path inside the public folder."
                  />
                  <SaveNotice
                    onSave={saveSettings}
                    isLoading={isSettingsLoading}
                    isSaving={isSavingSettings}
                    isReady={isSettingsReady}
                    error={settingsError}
                    isSaved={settingsSaved}
                  />
                </div>
              </section>
            ) : null}

            {activePanel === "homepage" ? (
              <section className="max-w-3xl">
                <div className="mb-8">
                  <p className="text-sm font-semibold text-brand">
                    Page content
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold">
                    Homepage content
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Edit the primary message visitors see when they arrive.
                  </p>
                </div>
                <div className="space-y-6 rounded-2xl border border-line bg-surface p-6">
                  <Field
                    id="hero-title"
                    label="Hero heading"
                    value={settings.heroTitle}
                    onChange={setField("heroTitle")}
                  />
                  <Field
                    id="hero-description"
                    label="Hero description"
                    value={settings.heroDescription}
                    onChange={setField("heroDescription")}
                    multiline
                  />
                  <div className="rounded-xl border border-line-light bg-page p-5">
                    <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
                      Preview
                    </p>
                    <p className="font-display text-xl font-bold">
                      {settings.heroTitle}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {settings.heroDescription}
                    </p>
                  </div>
                  <SaveNotice
                    onSave={saveSettings}
                    isLoading={isSettingsLoading}
                    isSaving={isSavingSettings}
                    isReady={isSettingsReady}
                    error={settingsError}
                    isSaved={settingsSaved}
                  />
                </div>
              </section>
            ) : null}

            {activePanel === "seo" ? (
              <section className="max-w-3xl">
                <div className="mb-8">
                  <p className="text-sm font-semibold text-brand">
                    Search appearance
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold">
                    SEO & metadata
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Manage how the homepage appears in search and when shared.
                  </p>
                </div>
                <div className="space-y-6 rounded-2xl border border-line bg-surface p-6">
                  <Field
                    id="browser-title"
                    label="Browser and search title"
                    value={settings.browserTitle}
                    onChange={setField("browserTitle")}
                    help={`${settings.browserTitle.length} characters`}
                  />
                  <Field
                    id="meta-description"
                    label="Meta description"
                    value={settings.metaDescription}
                    onChange={setField("metaDescription")}
                    multiline
                    help={`${settings.metaDescription.length} characters`}
                  />
                  <div className="rounded-xl border border-line-light bg-page p-5">
                    <p className="text-xs text-mint">https://panelpr.com</p>
                    <p className="mt-1 text-lg font-semibold text-[#1a0dab]">
                      {settings.browserTitle}
                    </p>
                    <p className="mt-1 text-sm text-ink-secondary">
                      {settings.metaDescription}
                    </p>
                  </div>
                  <SaveNotice
                    onSave={saveSettings}
                    isLoading={isSettingsLoading}
                    isSaving={isSavingSettings}
                    isReady={isSettingsReady}
                    error={settingsError}
                    isSaved={settingsSaved}
                  />
                </div>
              </section>
            ) : null}

            {activePanel === "integrations" ? (
              <section className="max-w-3xl">
                <div className="mb-8">
                  <p className="text-sm font-semibold text-brand">
                    Connected services
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold">
                    Integrations
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Review authentication and content-storage setup.
                  </p>
                </div>
                <div className="space-y-4">
                  {[
                    [
                      "Firebase Authentication",
                      "Google provider and server-verified session cookies",
                      "Connected",
                    ],
                    [
                      "MongoDB administrator records",
                      "Unique email and Firebase account binding",
                      "Enforced on server",
                    ],
                    [
                      "Content database",
                      "Persistent site settings and media storage",
                      "Connected",
                    ],
                  ].map(([name, description, status]) => (
                    <article
                      key={name}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5"
                    >
                      <div>
                        <h2 className="text-sm font-semibold">{name}</h2>
                        <p className="mt-1 text-xs text-muted">{description}</p>
                      </div>
                      <span className="rounded-full bg-mint-bg px-3 py-1.5 text-xs font-semibold text-mint">
                        {status}
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            {activePanel === "blog" ? <AdminBlog /> : null}
            {activePanel === "users" && user.role === "admin" ? (
              <AdminUsers />
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

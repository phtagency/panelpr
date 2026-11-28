"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ExternalLink,
  FileText,
  Globe,
  House,
  LayoutDashboard,
  LogOut,
  PanelsTopLeft,
  PenLine,
  Plug,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const AdminBlog = dynamic(() => import("./AdminBlog"), {
  loading: () => <p className="text-sm text-muted">Loading the blog editor…</p>,
});
const AdminUsers = dynamic(() => import("./AdminUsers"), {
  loading: () => <p className="text-sm text-muted">Loading user management…</p>,
});

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "identity", label: "Site identity", icon: PanelsTopLeft },
  { id: "homepage", label: "Homepage", icon: House },
  { id: "seo", label: "SEO & metadata", icon: Search },
  { id: "blog", label: "Blog posts", icon: FileText },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "users", label: "User management", icon: UsersRound },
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
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface-alt p-4">
      <div>
        <p className="text-sm font-semibold text-ink">
          {isSaved ? "Changes saved" : "Ready to update"}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
          Your changes will be published across the site after you save.
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-xs font-medium text-red-300">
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
  const sections = [
    {
      id: "identity",
      title: "Site identity",
      description: "Name, logo, and the details visitors recognize.",
      icon: PanelsTopLeft,
    },
    {
      id: "homepage",
      title: "Homepage",
      description: "Update the headline and introduction to your services.",
      icon: House,
    },
    {
      id: "seo",
      title: "Search appearance",
      description: "Tune the title and description shown in search.",
      icon: Search,
    },
    {
      id: "blog",
      title: "Blog posts",
      description: "Create, review, and publish articles.",
      icon: FileText,
    },
    {
      id: "integrations",
      title: "Integrations",
      description: "Review the tools available in this workspace.",
      icon: Plug,
    },
    ...(user.role === "admin"
      ? [
          {
            id: "users",
            title: "User management",
            description: "Manage editor and admin access.",
            icon: UsersRound,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-brand uppercase">
            Workspace overview
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {user.name?.split(" ")[0] || "Admin"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Keep your brand, content, and search presence up to date.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink-secondary transition hover:border-brand/50 hover:text-ink"
        >
          <ExternalLink size={16} aria-hidden="true" />
          View website
        </Link>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-brand/20 bg-[radial-gradient(ellipse_at_85%_10%,rgb(124_58_237_/_0.24),transparent_45%),linear-gradient(120deg,#17152a,#111722_68%)] p-6 sm:p-8">
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-light">
            <ShieldCheck size={14} aria-hidden="true" />
            Admin workspace
          </span>
          <h2 className="mt-5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Your next update starts here.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
            Make a quick edit or jump into the content studio. Changes are
            published only when you choose to save or publish them.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("blog")}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-brand-light"
            >
              <PenLine size={16} aria-hidden="true" />
              Write a post
            </button>
            <button
              type="button"
              onClick={() => onNavigate("homepage")}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/70 px-4 py-2.5 text-sm font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink"
            >
              Edit homepage
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <Globe
          size={150}
          strokeWidth={0.75}
          aria-hidden="true"
          className="pointer-events-none absolute -right-7 -bottom-12 hidden text-white/[0.04] sm:block"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
        <section>
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold">Manage your site</h2>
            <p className="mt-1 text-sm text-muted">
              Choose a workspace to make a focused update.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {sections.map(({ id, title, description, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="group flex min-h-36 flex-col items-start rounded-2xl border border-line bg-surface p-5 text-left transition hover:-translate-y-0.5 hover:border-brand/40 hover:bg-surface-alt focus-visible:outline-brand"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand-light">
                  <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="mt-4 flex w-full items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{title}</span>
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand"
                  />
                </span>
                <span className="mt-1 text-xs leading-relaxed text-muted">
                  {description}
                </span>
              </button>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-lg font-bold">Quick links</h2>
            <p className="mt-1 text-sm text-muted">
              Common tasks, one click away.
            </p>
            <div className="mt-4 divide-y divide-line">
              {[
                ["blog", "Manage blog posts", FileText],
                ["identity", "Update site identity", PanelsTopLeft],
                ["seo", "Edit search appearance", Search],
                ...(user.role === "admin"
                  ? [["users", "Manage user access", UsersRound]]
                  : []),
              ].map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className="flex w-full items-center gap-3 py-3 text-left text-sm font-medium text-ink-secondary transition hover:text-brand-light"
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint-bg text-mint">
                <ShieldCheck size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">Signed in securely</h2>
                <p className="mt-1 break-all text-xs leading-relaxed text-muted">
                  {user.email}
                </p>
                <span className="mt-3 inline-flex rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold capitalize text-ink-secondary">
                  {user.role} access
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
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
      <main className="admin-shell grid min-h-screen bg-page lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_80%_10%,rgb(124_58_237_/_0.22),transparent_38%),linear-gradient(145deg,#111722,#0a0d13)] p-8 text-white sm:p-12 lg:min-h-screen lg:p-16">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_45%,rgb(255_255_255_/_0.025))]" />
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
            <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-brand-light uppercase">
              Panel PR / Workspace
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.03] font-bold tracking-[-0.04em]">
              The control room for your public presence.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
              Manage your brand, site content, and publishing workflow in one
              focused workspace.
            </p>
            <div className="mt-10 grid max-w-lg gap-3">
              {[
                [PanelsTopLeft, "Brand and homepage", "Keep the site current."],
                [FileText, "Content studio", "Create and publish articles."],
                [ShieldCheck, "Role-based access", "Tools match your role."],
              ].map(([Icon, title, description]) => (
                <div
                  key={title}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-brand/25 bg-brand/10 text-brand-light">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      {title}
                    </span>
                    <span className="mt-1 block text-xs text-white/60">
                      {description}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-sm text-white/65">
            Private access for authorized Panel PR team members.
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
              <p className="text-sm font-semibold text-brand-light">
                Secure sign in
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-ink-secondary">
                <ShieldCheck size={13} aria-hidden="true" />
                Google account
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
                className="mt-5 rounded-xl border border-red-400/20 bg-red-950/40 px-4 py-3 text-sm text-red-200"
              >
                {errorMessage}
              </p>
            ) : null}

            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={Boolean(configurationIssue) || isSigningIn}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand/50 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleMark />
              {isSigningIn ? "Connecting to Google…" : "Continue with Google"}
            </button>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-surface-alt p-4">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-brand-light"
                aria-hidden="true"
              />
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
    <main className="admin-shell min-h-screen bg-page text-ink">
      <div className="mx-auto flex min-h-screen max-w-[1680px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-[#0f141e] px-4 py-6 lg:flex">
          <Link href="/" className="mb-9 flex items-center gap-3 px-2">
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
              <span className="block text-[10px] font-semibold tracking-[0.16em] text-muted">
                CONTROL ROOM
              </span>
            </span>
          </Link>

          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
            Workspace
          </p>
          <nav aria-label="Admin navigation" className="space-y-1">
            {visibleNavigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActivePanel(id)}
                aria-current={activePanel === id ? "page" : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  activePanel === id
                    ? "bg-brand/10 text-brand-light ring-1 ring-brand/20"
                    : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink"
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className={
                    activePanel === id
                      ? "text-brand-light"
                      : "text-muted group-hover:text-ink"
                  }
                />
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto border-t border-line pt-5">
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-sm font-bold text-brand-light">
                {user.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">
                  {user.name || "Panel PR user"}
                </p>
                <p className="truncate text-[11px] text-muted">{user.email}</p>
              </div>
              <span className="rounded-md border border-line px-1.5 py-1 text-[9px] font-bold tracking-wide text-ink-secondary uppercase">
                {user.role}
              </span>
            </div>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted transition hover:bg-white/[0.04] hover:text-ink"
            >
              <ExternalLink size={15} aria-hidden="true" />
              Open public website
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-4 border-b border-line bg-[#0a0d13]/90 px-5 backdrop-blur-xl sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src="/images/logo-icon.png"
                alt=""
                width={34}
                height={34}
                className="rounded-lg lg:hidden"
              />
              <div className="min-w-0">
                <p className="hidden text-[11px] text-muted sm:block">
                  Panel PR <span className="px-1 text-line">/</span> Workspace
                </p>
                <h1 className="truncate text-sm font-semibold text-ink">
                  {activeNavigation.label}
                </h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink sm:inline-flex"
              >
                <ExternalLink size={14} aria-hidden="true" />
                View site
              </Link>
              <span
                className="hidden h-8 w-px bg-line sm:block"
                aria-hidden="true"
              />
              <div
                className="grid h-9 w-9 place-items-center rounded-full border border-brand/25 bg-brand/10 text-sm font-bold text-brand-light"
                aria-label={`Signed in as ${user.email}`}
              >
                {user.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
              <button
                type="button"
                onClick={signOut}
                disabled={isSigningOut}
                className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-red-400/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={isSigningOut ? "Signing out" : "Sign out"}
              >
                <LogOut size={15} aria-hidden="true" />
                <span className="hidden sm:inline">
                  {isSigningOut ? "Signing out…" : "Sign out"}
                </span>
              </button>
            </div>
          </header>

          <div className="border-b border-line bg-[#0f141e] px-4 py-2.5 lg:hidden">
            <nav
              aria-label="Admin navigation"
              className="flex gap-2 overflow-x-auto"
            >
              {visibleNavigation.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActivePanel(id)}
                  aria-current={activePanel === id ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activePanel === id
                      ? "bg-brand/15 text-brand-light"
                      : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink"
                  }`}
                >
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="mx-5 mt-5 rounded-xl border border-red-400/20 bg-red-950/40 px-4 py-3 text-sm text-red-200 sm:mx-8"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="mx-auto max-w-[1320px] p-5 sm:p-8 xl:p-10">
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
                    <p className="mt-1 text-lg font-semibold text-blue-300">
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
                    Workspace tools
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold">
                    Platform overview
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Review the tools available in this workspace. Connection
                    health checks are not displayed here.
                  </p>
                </div>
                <div className="space-y-4">
                  {[
                    [
                      ShieldCheck,
                      "Account access",
                      "Google sign-in with role-based access to dashboard features.",
                    ],
                    [
                      FileText,
                      "Publishing",
                      "Draft and publish blog articles from the content studio.",
                    ],
                    [
                      PanelsTopLeft,
                      "Site controls",
                      "Update the homepage, site identity, and search metadata.",
                    ],
                  ].map(([Icon, name, description]) => (
                    <article
                      key={name}
                      className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand-light">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="pt-0.5">
                        <h2 className="text-sm font-semibold">{name}</h2>
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {description}
                        </p>
                      </div>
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

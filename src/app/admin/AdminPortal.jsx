"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

const navigation = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "identity", label: "Site identity", icon: "layers" },
  { id: "homepage", label: "Homepage", icon: "home" },
  { id: "seo", label: "SEO & metadata", icon: "search" },
  { id: "integrations", label: "Integrations", icon: "settings" },
];

const initialSettings = {
  siteName: "Panel PR",
  logoUrl: "/images/logo-icon.png",
  heroTitle: "Your Name Deserves a Knowledge Panel.",
  heroDescription:
    "Panel PR builds your Google Knowledge Panel and amplifies your authority with Digital PR placements in top-tier publications.",
  browserTitle: "Panel PR | Google Knowledge Panel & Digital PR Agency",
  metaDescription:
    "Panel PR builds Google Knowledge Panels and places Digital PR in top-tier publications. 500+ panels delivered.",
};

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

function SaveNotice() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/10 p-4">
      <div>
        <p className="text-sm font-semibold text-ink">Database not connected</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
          These fields are a preview only. Changes will not persist until the
          database is configured.
        </p>
      </div>
      <button
        type="button"
        disabled
        className="cursor-not-allowed rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white opacity-50"
        title="Connect the database before saving"
      >
        Save changes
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
            Friday, November 28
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
                Choose an area to preview its settings.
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
            Your session is verified on the server. Database-backed saving is
            the next step once your database details are available.
          </p>
          <div className="mt-6 space-y-3">
            {[
              ["Google sign-in", true],
              ["Admin email allowlist", true],
              ["Database persistence", false],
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

export default function AdminPortal({ initialUser, configurationIssue }) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [activePanel, setActivePanel] = useState("overview");
  const [settings, setSettings] = useState(initialSettings);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function updateSetting(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
  }

  async function signInWithGoogle() {
    setErrorMessage("");
    setIsSigningIn(true);
    let auth;
    let signedIn = false;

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
        import("firebase/auth"),
      ]);

      auth = getFirebaseClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ idToken }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Google sign-in could not be verified.");
      }

      signedIn = true;
      await signOut(auth);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Google sign-in could not be completed. Please try again.",
      );
    } finally {
      setIsSigningIn(false);
    }

    if (signedIn) {
      router.refresh();
    }
  }

  async function signOut() {
    setErrorMessage("");
    setIsSigningOut(true);

    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Sign out could not be completed.");
      }
      setUser(null);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Sign out could not be completed. Please try again.",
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
            <p className="text-sm font-semibold text-brand">Welcome back</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
              Sign in to your dashboard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Continue with the approved Google account for your admin access.
              No password sign-in is available.
            </p>

            {configurationIssue ? (
              <div
                role="status"
                className="mt-7 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm leading-relaxed text-ink-secondary"
              >
                <p className="font-semibold text-ink">
                  Firebase setup is required
                </p>
                <p className="mt-1">{configurationIssue}</p>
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
                Access is restricted by a server-side admin email allowlist.
                Google sign-in uses a secure, HTTP-only session.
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

  const activeNavigation =
    navigation.find((item) => item.id === activePanel) ?? navigation[0];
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
            {navigation.map(({ id, label, icon }) => (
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
                          : "⚙"}
                </span>
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-line bg-page p-4">
            <p className="text-xs font-semibold">Need help?</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Database-backed publishing will be enabled after setup.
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
                <p className="text-xs text-muted">{user.email}</p>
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
              {navigation.map(({ id, label }) => (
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
                      src="/images/logo-icon.png"
                      alt="Current Panel PR logo"
                      width={56}
                      height={56}
                      className="rounded-xl"
                    />
                    <div>
                      <p className="text-sm font-semibold">Current site logo</p>
                      <p className="mt-1 text-xs text-muted">
                        Logo uploads will be connected to storage with the
                        database setup.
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
                  <SaveNotice />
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
                  <SaveNotice />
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
                  <SaveNotice />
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
                      "Admin allowlist",
                      "Approved email addresses from ADMIN_EMAILS",
                      "Enforced on server",
                    ],
                    [
                      "Content database",
                      "Persistent site settings and media storage",
                      "Connect next",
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
          </div>
        </section>
      </div>
    </main>
  );
}

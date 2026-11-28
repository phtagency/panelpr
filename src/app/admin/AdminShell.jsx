"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Command,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelsTopLeft,
  Search,
  Sun,
  UsersRound,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Dialog from "@/components/ui/Dialog";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import { initialsFor } from "@/lib/format";

const navGroups = [
  {
    label: "Workspace",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/blog", label: "Blog posts", icon: FileText },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
    ],
  },
  {
    label: "Site",
    adminOnly: true,
    items: [{ href: "/admin/site", label: "Site content", icon: PanelsTopLeft }],
  },
  {
    label: "People",
    adminOnly: true,
    items: [{ href: "/admin/users", label: "Users", icon: UsersRound }],
  },
];

const pageTitles = [
  ["/admin/blog/new", "New post"],
  ["/admin/blog", "Blog posts"],
  ["/admin/media", "Media"],
  ["/admin/site", "Site content"],
  ["/admin/users", "Users"],
  ["/admin/no-access", "Access"],
  ["/admin", "Overview"],
];

function resolvePageTitle(pathname) {
  if (pathname.startsWith("/admin/blog/") && pathname !== "/admin/blog/new") {
    return "Edit post";
  }
  const match = pageTitles.find(
    ([href]) => pathname === href || pathname.startsWith(`${href}/`),
  );
  return match?.[1] ?? "Dashboard";
}

function isActivePath(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function UserAvatar({ user, size = 32 }) {
  if (user?.photoUrl) {
    return (
      <Image
        src={user.photoUrl}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-bold text-brand-light"
      style={{ width: size, height: size }}
    >
      {initialsFor(user?.name, user?.email)}
    </span>
  );
}

export default function AdminShell({ user, children }) {
  return (
    <ToastProvider>
      <AdminShellInner user={user}>{children}</AdminShellInner>
    </ToastProvider>
  );
}

function AdminShellInner({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { setTheme, theme: currentTheme } = useTheme();

  const groups = useMemo(
    () => navGroups.filter((group) => !group.adminOnly || user.role === "admin"),
    [user.role],
  );

  const allItems = useMemo(
    () => groups.flatMap((group) => group.items),
    [groups],
  );

  const pageTitle = resolvePageTitle(pathname);

  const matches = useMemo(() => {
    const query = paletteQuery.trim().toLowerCase();
    if (!query) return allItems;
    return allItems.filter((item) => item.label.toLowerCase().includes(query));
  }, [allItems, paletteQuery]);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!paletteOpen) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById("admin-command-input")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [paletteOpen]);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    const result = await logout();
    if (!result.success) {
      toast.error(result.error ?? "We couldn't sign you out.");
      setIsSigningOut(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }, [logout, router, toast]);

  const goTo = useCallback(
    (href) => {
      setPaletteOpen(false);
      setPaletteQuery("");
      setMobileNavOpen(false);
      router.push(href);
    },
    [router],
  );

  const navigation = (
    <nav aria-label="Admin" className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {group.label}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setMobileNavOpen(false);
                      setUserMenuOpen(false);
                    }}
                    className={`group flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-brand/10 text-brand-light ring-1 ring-brand/20"
                        : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink"
                    }`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={active ? "text-brand-light" : "text-muted group-hover:text-ink"}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-page text-ink">
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-line bg-chrome px-4 py-6 lg:flex">
        <Link href="/admin" className="mb-7 flex items-center gap-3 px-2">
          <Image
            src="/images/logo-icon.png"
            alt=""
            width={38}
            height={38}
            className="rounded-xl"
          />
          <span>
            <span className="block font-display text-lg font-bold">Panel PR</span>
            <span className="block text-[11px] font-semibold tracking-[0.14em] text-muted">
              CONTROL ROOM
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mb-6 flex items-center gap-2 rounded-control border border-line bg-panel-raised px-3 py-2 text-xs text-muted transition hover:border-brand/40 hover:text-ink"
        >
          <Search size={14} aria-hidden="true" />
          Search or jump to…
          <span className="ml-auto rounded border border-line px-1.5 py-0.5 text-[10px] font-semibold">
            ⌘K
          </span>
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto">{navigation}</div>

        <div className="mt-6 border-t border-line pt-4">
          <div className="flex items-center gap-3 rounded-control bg-white/[0.035] p-2.5">
            <UserAvatar user={user} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                {user.name || "Panel PR user"}
              </p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
            <Badge tone="brand" className="capitalize">
              {user.role}
            </Badge>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-chrome/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-control border border-line text-ink-secondary transition hover:border-brand/40 hover:text-ink lg:hidden"
            >
              <Menu size={17} aria-hidden="true" />
            </button>
            <Image
              src="/images/logo-icon.png"
              alt=""
              width={30}
              height={30}
              className="rounded-lg lg:hidden"
            />
            <div className="min-w-0">
              <p className="hidden text-[11px] text-muted sm:block">
                Workspace <span className="px-1 text-line-strong">/</span> {pageTitle}
              </p>
              <p className="truncate text-sm font-semibold text-ink">{pageTitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search dashboard"
              className="grid h-9 w-9 place-items-center rounded-control border border-line text-ink-secondary transition hover:border-brand/40 hover:text-ink lg:hidden"
            >
              <Search size={16} aria-hidden="true" />
            </button>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-control border border-line px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:border-brand/40 hover:text-ink sm:inline-flex"
            >
              <ExternalLink size={14} aria-hidden="true" />
              View site
            </Link>
            <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((open) => !open)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 rounded-full border border-line bg-panel p-0.5 pr-2 text-ink-secondary transition hover:border-brand/40"
              >
                <UserAvatar user={user} />
                <ChevronDown size={14} aria-hidden="true" />
                <span className="sr-only">Account menu</span>
              </button>

              {userMenuOpen ? (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setUserMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    className="absolute right-0 z-40 mt-2 w-64 rounded-card border border-line bg-panel p-2 shadow-2xl"
                  >
                    <div className="flex items-center gap-3 px-2 py-2">
                      <UserAvatar user={user} size={36} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {user.name || "Panel PR user"}
                        </p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                    </div>
                    <div className="px-2 pb-2">
                      <Badge tone="brand" className="capitalize">
                        {user.role} access
                      </Badge>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        setTheme(currentTheme === "dark" ? "light" : "dark")
                      }
                      className="flex w-full items-center gap-2 rounded-control px-2 py-2 text-sm text-ink-secondary transition hover:bg-white/[0.05] hover:text-ink"
                    >
                      {currentTheme === "dark" ? (
                        <>
                          <Sun size={15} aria-hidden="true" />
                          Light mode
                        </>
                      ) : (
                        <>
                          <Moon size={15} aria-hidden="true" />
                          Dark mode
                        </>
                      )}
                    </button>
                    <div className="my-1 h-px bg-line" />
                    <Link
                      role="menuitem"
                      href="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-control px-2 py-2 text-sm text-ink-secondary transition hover:bg-white/[0.05] hover:text-ink"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      Open public website
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={signOut}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-2 rounded-control px-2 py-2 text-sm font-medium text-danger transition hover:bg-danger-bg disabled:opacity-50"
                    >
                      <LogOut size={15} aria-hidden="true" />
                      {isSigningOut ? "Signing out…" : "Sign out"}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {children}
        </main>
      </div>

      <Dialog
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="Navigation"
        description="Panel PR control room"
      >
        <div className="max-h-[55vh] overflow-y-auto">
          {mobileNavOpen ? navigation : null}
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-2 text-sm text-muted transition hover:text-ink"
        >
          <ExternalLink size={15} aria-hidden="true" />
          Open public website
        </Link>
      </Dialog>

      <Dialog
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        title="Jump to"
        description="Search panels and actions"
      >
        <div className="flex items-center gap-2 rounded-control border border-line bg-page px-3">
          <Search size={16} className="text-muted" aria-hidden="true" />
          <input
            id="admin-command-input"
            value={paletteQuery}
            onChange={(event) => setPaletteQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches[0]) {
                event.preventDefault();
                goTo(matches[0].href);
              }
            }}
            placeholder="Search panels…"
            aria-label="Search dashboard"
            className="search-input h-11 w-full bg-transparent text-sm text-ink outline-none"
          />
        </div>

        <ul className="mt-3 space-y-1">
          {matches.length ? (
            matches.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => goTo(item.href)}
                    className="flex w-full items-center gap-3 rounded-control px-2 py-2 text-left text-sm text-ink-secondary transition hover:bg-white/[0.05] hover:text-ink"
                  >
                    <Icon size={16} aria-hidden="true" />
                    {item.label}
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-2 py-3 text-sm text-muted">
              Nothing matches “{paletteQuery}”.
            </li>
          )}
        </ul>

        <p className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-[11px] text-muted">
          <Command size={12} aria-hidden="true" /> Enter to open · Esc to close
        </p>
      </Dialog>
    </div>
  );
}

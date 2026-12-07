import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileText,
  PanelsTopLeft,
  PenLine,
  UsersRound,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import ButtonLink from "@/components/ui/ButtonLink";
import MetricCard from "@/components/ui/MetricCard";
import { SITE_SETTING_RECOMMENDATIONS } from "@/lib/admin/site-settings-shared";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

const shortcuts = [
  {
    href: "/admin/blog/new",
    label: "Write a post",
    description: "Create a draft or publish.",
    icon: PenLine,
  },
  {
    href: "/admin/site",
    label: "Edit site content",
    description: "Homepage, brand and SEO.",
    icon: PanelsTopLeft,
    adminOnly: true,
  },
  {
    href: "/admin/users",
    label: "Manage access",
    description: "Grant editor or admin roles.",
    icon: UsersRound,
    adminOnly: true,
  },
  {
    href: "/blog",
    label: "View the blog",
    description: "See what visitors see.",
    icon: ExternalLink,
    external: true,
  },
];

function buildAttentionItems({ metrics, site, settings, role }) {
  const items = [];

  if (metrics.staleDraft) {
    items.push({
      id: "stale-draft",
      text: `Draft “${metrics.staleDraft.title}” has not been touched since ${formatRelativeTime(metrics.staleDraft.updatedAt)}.`,
    });
  }

  if (role === "admin" && metrics.pendingRequests > 0) {
    items.push({
      id: "requests",
      text: `${metrics.pendingRequests} ${metrics.pendingRequests === 1 ? "person is" : "people are"} waiting for dashboard access.`,
      href: "/admin/users",
      linkLabel: "Review",
    });
  }

  if (role !== "admin") return items;

  if (!site.updatedAt) {
    items.push({
      id: "site-never",
      text: "Site content has never been saved from the dashboard — the homepage is using built-in defaults.",
      href: "/admin/site",
      linkLabel: "Edit content",
    });
  }

  if (settings.metaDescription.length > SITE_SETTING_RECOMMENDATIONS.metaDescription) {
    items.push({
      id: "meta-long",
      text: `Meta description is ${settings.metaDescription.length} characters; search results usually truncate after ${SITE_SETTING_RECOMMENDATIONS.metaDescription}.`,
      href: "/admin/site#seo",
      linkLabel: "Tighten it",
    });
  }

  return items;
}

export default function Overview({ user, metrics, site, settings, status = [] }) {
  const attention = buildAttentionItems({
    metrics,
    site,
    settings,
    role: user.role,
  });
  const visibleShortcuts = shortcuts.filter(
    (shortcut) => !shortcut.adminOnly || user.role === "admin",
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Workspace overview
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-[28px]">
            Welcome back, {user.name?.split(" ")[0] || "Admin"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            {metrics.counts.draft > 0
              ? `${metrics.counts.draft} draft${metrics.counts.draft === 1 ? "" : "s"} in progress · `
              : ""}
            {metrics.counts.published} published article
            {metrics.counts.published === 1 ? "" : "s"}
          </p>
        </div>
        <ButtonLink href="/admin/blog/new" icon={PenLine}>
          New post
        </ButtonLink>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Published"
          value={metrics.counts.published}
          hint="Live on the public blog"
          icon={FileText}
        />
        <MetricCard
          label="Drafts"
          value={metrics.counts.draft}
          hint={metrics.staleDraft ? "1 needs attention" : "Nothing stale"}
          icon={PenLine}
          tone={metrics.staleDraft ? "warning" : "brand"}
        />
        {user.role === "admin" ? (
          <MetricCard
            label="People"
            value={metrics.users ?? 0}
            hint={`${metrics.pendingRequests ?? 0} awaiting access`}
            icon={UsersRound}
            tone={metrics.pendingRequests ? "warning" : "brand"}
          />
        ) : (
          <MetricCard
            label="Your role"
            value={user.role === "editor" ? "Editor" : "Admin"}
            hint="Blog access is scoped to your posts"
            icon={UsersRound}
          />
        )}
        <MetricCard
          label="Site content"
          value={site.updatedAt ? formatRelativeTime(site.updatedAt) : "Never"}
          hint={
            site.updatedBy ? `Last saved by ${site.updatedBy}` : "Using built-in defaults"
          }
          icon={Clock}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Needs attention</h2>
              <p className="mt-1 text-xs text-muted">
                Small issues that affect what visitors see.
              </p>
            </div>
            <Badge tone={attention.length ? "warning" : "success"}>
              {attention.length
                ? `${attention.length} item${attention.length === 1 ? "" : "s"}`
                : "All clear"}
            </Badge>
          </div>

          {attention.length ? (
            <ul className="mt-4 divide-y divide-line">
              {attention.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <p className="text-sm leading-relaxed text-ink-secondary">{item.text}</p>
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="shrink-0 text-xs font-semibold text-brand hover:underline"
                    >
                      {item.linkLabel}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-control border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              Everything looks healthy. New drafts and access requests will appear here.
            </p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Recent activity</h2>
              <p className="mt-1 text-xs text-muted">The five most recently updated posts.</p>
            </div>
            <Link href="/admin/blog" className="text-xs font-semibold text-brand hover:underline">
              All posts
            </Link>
          </div>

          {metrics.recentPosts.length ? (
            <ul className="mt-4 space-y-1">
              {metrics.recentPosts.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/admin/blog/${post.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-control px-2 py-2 transition hover:bg-white/[0.04]"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        post.status === "published" ? "bg-success" : "bg-warning"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {post.title}
                      </span>
                      <span className="block text-[11px] text-muted">
                        {post.status === "published" ? "Published" : "Draft"} ·{" "}
                        {formatRelativeTime(post.updatedAt)}
                      </span>
                    </span>
                    <ArrowRight size={14} className="shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-control border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              No articles yet. Your first draft will show up here.
            </p>
          )}

          <p className="mt-4 border-t border-line pt-3 text-[11px] text-muted">
            Site content last saved{" "}
            {site.updatedAt ? formatDateTime(site.updatedAt) : "never"}
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">System status</h2>
            <p className="mt-1 text-xs text-muted">
              Deployment health for this environment.
            </p>
          </div>
          <Badge
            tone={status.every((item) => item.ok) ? "success" : "warning"}
          >
            {status.every((item) => item.ok) ? "All systems ready" : "Needs attention"}
          </Badge>
        </div>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {status.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-control border border-line bg-panel-raised px-3 py-2.5"
            >
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  item.ok ? "bg-success" : "bg-warning"
                }`}
              />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{item.label}</span>
                  <Badge tone={item.tone ?? (item.ok ? "success" : "warning")}>
                    {item.ok ? "Ready" : "Missing config"}
                  </Badge>
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted">
                  {item.detail}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">Shortcuts</h2>
        <p className="mt-1 text-xs text-muted">Jump straight into the most common tasks.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {visibleShortcuts.map(({ href, label, description, icon: Icon, external }) => (
            <Link
              key={href}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="group rounded-control border border-line bg-panel-raised p-4 transition hover:border-brand/40"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-brand/20 bg-brand/10 text-brand-light">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{label}</span>
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand"
                />
              </span>
              <span className="mt-1 block text-xs text-muted">{description}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}

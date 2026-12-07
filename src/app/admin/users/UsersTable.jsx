"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Dialog from "@/components/ui/Dialog";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatRelativeTime, initialsFor } from "@/lib/format";

const roles = [
  { value: "user", label: "User" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

const roleConsequences = {
  user: "Can sign in but has no dashboard access.",
  editor: "Can create, edit and publish articles.",
  admin: "Full access, including site content and user management.",
};

const filters = [
  { id: "all", label: "Everyone" },
  { id: "admin", label: "Admins" },
  { id: "editor", label: "Editors" },
  { id: "user", label: "No access" },
];

function Avatar({ user, size = 36 }) {
  if (user.photoUrl) {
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
      {initialsFor(user.name, user.email)}
    </span>
  );
}

export default function UsersTable({
  initialUsers,
  initialHasMore,
  initialNextCursor,
  currentUid,
  pendingWindowStart = null,
}) {
  const toast = useToast();
  const [users, setUsers] = useState(initialUsers);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loadingMore, setLoadingMore] = useState(false);
  const [pendingRole, setPendingRole] = useState(null);
  const [selectedRole, setSelectedRole] = useState("user");
  const [savingRole, setSavingRole] = useState(false);

  const counts = useMemo(
    () => ({
      all: users.length,
      admin: users.filter((user) => user.role === "admin").length,
      editor: users.filter((user) => user.role === "editor").length,
      user: users.filter((user) => user.role === "user").length,
    }),
    [users],
  );

  const requests = useMemo(() => {
    // Same 14-day window the Overview uses, so both surfaces agree on what
    // counts as a pending access request. The cutoff is supplied by the server
    // component so this stays a pure calculation.
    const cutoff = pendingWindowStart
      ? new Date(pendingWindowStart).getTime()
      : Number.NEGATIVE_INFINITY;

    return users.filter(
      (user) =>
        user.role === "user" &&
        user.lastLoginAt &&
        new Date(user.lastLoginAt).getTime() >= cutoff,
    );
  }, [users, pendingWindowStart]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (!search) return true;
      return (
        (user.name ?? "").toLowerCase().includes(search) ||
        (user.email ?? "").toLowerCase().includes(search)
      );
    });
  }, [users, query, roleFilter]);

  async function loadMore() {
    if (!nextCursor) {
      setHasMore(false);
      return;
    }

    setLoadingMore(true);
    try {
      const response = await fetch(
        `/api/admin/users?cursor=${encodeURIComponent(nextCursor)}`,
        {
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "More accounts could not be loaded.");
      }

      setUsers((current) => {
        // Guard against duplicates even if a cursor is replayed.
        const seen = new Set(current.map((user) => user.uid));
        return [...current, ...payload.users.filter((user) => !seen.has(user.uid))];
      });
      setNextCursor(payload.nextCursor ?? null);
      setHasMore(Boolean(payload.hasMore && payload.nextCursor));
    } catch (loadError) {
      toast.error(
        loadError instanceof Error
          ? loadError.message
          : "More accounts could not be loaded.",
      );
    } finally {
      setLoadingMore(false);
    }
  }

  function openRoleDialog(user) {
    setPendingRole(user);
    setSelectedRole(user.role);
  }

  async function applyRole() {
    if (!pendingRole || selectedRole === pendingRole.role) {
      setPendingRole(null);
      return;
    }

    setSavingRole(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ firebaseUid: pendingRole.uid, role: selectedRole }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The role could not be updated.");
      }

      setUsers((current) =>
        current.map((user) => (user.uid === payload.user.uid ? payload.user : user)),
      );
      toast.success(
        `Access updated for ${payload.user.name || payload.user.email}.`,
      );
      setPendingRole(null);
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "The role could not be updated.",
      );
    } finally {
      setSavingRole(false);
    }
  }

  async function grantEditor(user) {
    setPendingRole(user);
    setSelectedRole("editor");
    setSavingRole(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ firebaseUid: user.uid, role: "editor" }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Access could not be granted.");
      }
      setUsers((current) =>
        current.map((item) => (item.uid === payload.user.uid ? payload.user : item)),
      );
      toast.success(`${payload.user.name || payload.user.email} can now edit posts.`);
      setPendingRole(null);
    } catch (grantError) {
      toast.error(
        grantError instanceof Error ? grantError.message : "Access could not be granted.",
      );
    } finally {
      setSavingRole(false);
    }
  }

  return (
    <div>
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          People
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">Users</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Every Google sign-in creates an account. Grant editor access for blog
          work, or admin access for the full dashboard.
        </p>
      </header>

      {requests.length ? (
        <div className="mt-6">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">Access requests</h2>
                <p className="mt-1 text-xs text-muted">
                  Accounts that signed in but have no dashboard access.
                </p>
              </div>
              <Badge tone="warning">{requests.length} waiting</Badge>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {requests.map((user) => (
                <li key={user.uid} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar user={user} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {user.name || "Google user"}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {user.email} ·{" "}
                      <span suppressHydrationWarning>
                        asked {formatRelativeTime(user.lastLoginAt)}
                      </span>
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => grantEditor(user)}
                    loading={savingRole && pendingRole?.uid === user.uid}
                  >
                    Grant editor
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      <div className="mt-6">
        <Card padded={false}>
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 rounded-control border border-line bg-page px-3 sm:max-w-xs sm:flex-1">
              <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or email…"
                aria-label="Search users"
                className="search-input h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
              />
            </div>

            <div role="group" aria-label="Filter by role" className="flex flex-wrap gap-1.5">
              {filters.map((filter) => {
                const active = roleFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setRoleFilter(filter.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-brand/40 bg-brand/10 text-brand-light"
                        : "border-line text-ink-secondary hover:border-brand/30 hover:text-ink"
                    }`}
                  >
                    {filter.label}
                    <span className="tabular-nums text-[11px] text-muted">
                      {counts[filter.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {filtered.length ? (
            <>
              {/* Phones get tappable cards; tables reflow badly on narrow screens. */}
              <ul className="divide-y divide-line md:hidden">
                {filtered.map((user) => (
                  <li key={user.uid} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start gap-3">
                      <Avatar user={user} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 truncate font-semibold text-ink">
                          {user.name || "Google user"}
                          {user.uid === currentUid ? (
                            <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-light">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                      <Badge
                        tone={
                          user.role === "admin"
                            ? "brand"
                            : user.role === "editor"
                              ? "success"
                              : "neutral"
                        }
                        className="shrink-0 capitalize"
                      >
                        {user.role === "user" ? "No access" : user.role}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-muted" suppressHydrationWarning>
                        {user.lastLoginAt
                          ? `Last active ${formatRelativeTime(user.lastLoginAt)}`
                          : "Never signed in"}
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openRoleDialog(user)}
                        disabled={user.uid === currentUid}
                      >
                        Change role
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-[0.12em] text-muted">
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Person
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Access
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Last active
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((user) => (
                    <tr key={user.uid} className="transition hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={user} />
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 truncate font-semibold text-ink">
                              {user.name || "Google user"}
                              {user.uid === currentUid ? (
                                <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-light">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={
                            user.role === "admin"
                              ? "brand"
                              : user.role === "editor"
                                ? "success"
                                : "neutral"
                          }
                          className="capitalize"
                        >
                          {user.role === "user" ? "No access" : user.role}
                        </Badge>
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3 text-xs text-muted"
                        suppressHydrationWarning
                      >
                        {user.lastLoginAt ? formatRelativeTime(user.lastLoginAt) : "Never"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openRoleDialog(user)}
                          disabled={user.uid === currentUid}
                          title={
                            user.uid === currentUid
                              ? "Ask another administrator to change your own role."
                              : undefined
                          }
                        >
                          Change role
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          ) : (
            <div className="p-4">
              <EmptyState
                icon={UsersRound}
                title={users.length ? "No accounts match your filters" : "No accounts yet"}
                description={
                  users.length
                    ? "Try a different search term or access filter."
                    : "Accounts appear here after someone signs in with Google."
                }
                action={
                  users.length ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setRoleFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  ) : null
                }
              />
            </div>
          )}

          {hasMore ? (
            <div className="border-t border-line px-4 py-4">
              <Button variant="secondary" size="sm" onClick={loadMore} loading={loadingMore}>
                Load more accounts
              </Button>
            </div>
          ) : null}
        </Card>
      </div>

      <Dialog
        open={Boolean(pendingRole)}
        onClose={() => setPendingRole(null)}
        title="Change access"
        description={`Update the role for ${pendingRole?.email ?? "this account"}.`}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPendingRole(null)}
              disabled={savingRole}
            >
              Cancel
            </Button>
            <Button size="sm" onClick={applyRole} loading={savingRole}>
              Save access
            </Button>
          </>
        }
      >
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Role
          </legend>
          {roles.map((role) => (
            <label
              key={role.value}
              className={`flex cursor-pointer items-start gap-3 rounded-control border p-3 transition ${
                selectedRole === role.value
                  ? "border-brand/40 bg-brand/10"
                  : "border-line hover:border-brand/30"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={role.value}
                checked={selectedRole === role.value}
                onChange={() => setSelectedRole(role.value)}
                className="mt-0.5 accent-[var(--brand)]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">{role.label}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                  {roleConsequences[role.value]}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        {pendingRole?.uid === currentUid ? (
          <p className="mt-3 text-xs leading-relaxed text-warning">
            You cannot change your own role. Ask another administrator.
          </p>
        ) : null}
      </Dialog>
    </div>
  );
}

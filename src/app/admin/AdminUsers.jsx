"use client";

import { useCallback, useEffect, useState } from "react";

const roles = [
  { value: "user", label: "User" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

function formatLastLogin(value) {
  if (!value) return "No previous sign-in";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [nextSkip, setNextSkip] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [updatingUid, setUpdatingUid] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchPage = useCallback(async (skip, signal) => {
    const response = await fetch(`/api/admin/users?skip=${skip}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || "User accounts could not be loaded.");
    }

    return payload;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(0, controller.signal)
      .then((payload) => {
        if (controller.signal.aborted) return;
        setUsers(payload.users);
        setNextSkip(payload.nextSkip);
        setHasMore(payload.hasMore);
      })
      .catch((loadError) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "User accounts could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [fetchPage]);

  async function loadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const payload = await fetchPage(nextSkip);
      setUsers((current) => [...current, ...payload.users]);
      setNextSkip(payload.nextSkip);
      setHasMore(payload.hasMore);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "More accounts could not be loaded.",
      );
    } finally {
      setLoadingMore(false);
    }
  }

  async function updateRole(user, role) {
    if (user.role === role) return;
    setUpdatingUid(user.uid);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ firebaseUid: user.uid, role }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "The user role could not be updated.");
      }

      setUsers((current) =>
        current.map((item) =>
          item.uid === payload.user.uid ? payload.user : item,
        ),
      );
      setNotice(`Access updated for ${payload.user.name || payload.user.email}.`);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "The user role could not be updated.",
      );
    } finally {
      setUpdatingUid("");
    }
  }

  return (
    <section>
      <div className="mb-8">
        <p className="text-sm font-semibold text-brand">Access control</p>
        <h1 className="mt-2 font-display text-3xl font-bold">
          User management
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          New Google accounts are saved as users. Assign editor access for blog
          management or admin access for the full dashboard.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-400/20 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-mint/20 bg-mint-bg px-4 py-3 text-sm font-medium text-mint"
        >
          {notice}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold">Registered users</h2>
            <p className="mt-1 text-xs text-muted">
              Showing {users.length} account{users.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {isLoading ? (
          <p className="px-5 py-8 text-sm text-muted">Loading accounts…</p>
        ) : users.length ? (
          <ul className="divide-y divide-line">
            {users.map((user) => (
              <li
                key={user.uid}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {user.name || "Google user"}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted">
                    {user.email}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Last signed in {formatLastLogin(user.lastLoginAt)}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                  <span className="sr-only">Role for {user.email}</span>
                  <select
                    value={
                      roles.some((role) => role.value === user.role)
                        ? user.role
                        : "user"
                    }
                    disabled={updatingUid === user.uid}
                    onChange={(event) => updateRole(user, event.target.value)}
                    className="rounded-lg border border-line bg-page px-3 py-2 text-sm text-ink outline-none focus:border-brand disabled:opacity-50"
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-sm text-muted">
            No registered users yet. Google sign-ins will appear here.
          </p>
        )}

        {hasMore ? (
          <div className="border-t border-line px-5 py-4">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink-secondary transition hover:border-brand hover:text-brand disabled:opacity-50"
            >
              {loadingMore ? "Loading…" : "Load more users"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

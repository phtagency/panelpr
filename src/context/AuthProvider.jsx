"use client";

import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children, initialUser = null }) {
  const [user, setUser] = useState(initialUser);

  const login = useCallback(async (idToken) => {
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ idToken }),
      });
      const payload = await response.json();

      if (!response.ok) {
        const roleRequired = payload.code === "ROLE_REQUIRED";
        const fallback =
          response.status === 429
            ? "Too many sign-in attempts. Wait a minute and try again."
            : response.status === 401
              ? "Your Google sign-in expired. Please try again."
              : "We couldn't complete sign-in. Please try again later.";

        return {
          success: false,
          status: response.status,
          code: payload.code,
          error: roleRequired
            ? "Your account needs dashboard access before you can continue."
            : // Surface the server's specific message (rate limiting, missing
              // configuration, database unavailable) instead of hiding it.
              (typeof payload.error === "string" && payload.error) || fallback,
        };
      }

      setUser(payload.user);
      return { success: true, user: payload.user };
    } catch {
      return {
        success: false,
        status: 0,
        error: "We couldn't reach the sign-in service. Please try again.",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        return {
          success: false,
          error: "We couldn't sign you out. Please try again.",
        };
      }

      setUser(null);
      return { success: true };
    } catch {
      return {
        success: false,
        error: "We couldn't reach the sign-out service. Please try again.",
      };
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isLoading: false,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

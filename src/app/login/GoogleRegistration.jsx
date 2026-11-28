"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function GoogleRegistration() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function registerWithGoogle() {
    setErrorMessage("");
    setIsRegistering(true);
    let auth;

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

      auth = getFirebaseClientAuth();
      await setPersistence(auth, inMemoryPersistence);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      await signOut(auth);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        setErrorMessage(
          response.status === 401
            ? "Your Google sign-in expired. Please try again."
            : response.status === 403
              ? "Please use a verified Google account to register."
              : "We couldn't save your account. Please try again later.",
        );
        return;
      }

      setIsRegistered(true);
    } catch (error) {
      const errorCode =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string"
          ? error.code
          : "";

      setErrorMessage(
        errorCode === "auth/popup-closed-by-user"
          ? "Sign-in was canceled. You can try again whenever you're ready."
          : "We couldn't complete sign-in. Please try again later.",
      );
    } finally {
      setIsRegistering(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-page lg:grid-cols-[1fr_0.9fr]">
      <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-brand-light p-8 text-white sm:p-12 lg:min-h-screen lg:p-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgb(255_255_255_/_0.16),transparent_35%)]" />
        <Link href="/" className="relative inline-flex w-fit items-center gap-3">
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
            Panel PR account
          </p>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.03] font-extrabold tracking-[-0.04em]">
            One account for what comes next.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
            Register with Google to keep your profile ready for future Panel PR
            features.
          </p>
        </div>
        <p className="relative text-sm text-white/65">
          Your profile is saved securely and is not an admin account.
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
          <p className="text-sm font-semibold text-brand">Welcome</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Sign in or create an account
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Continue with Google. We save your name, email and profile photo so
            your account is ready for future features.
          </p>

          {isRegistered ? (
            <p
              role="status"
              className="mt-7 rounded-xl border border-mint/30 bg-mint-bg px-4 py-3 text-sm text-mint"
            >
              Your account is ready. You can return to the homepage.
            </p>
          ) : null}

          {errorMessage ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {errorMessage}
            </p>
          ) : null}

          {!isRegistered ? (
            <button
              type="button"
              onClick={registerWithGoogle}
              disabled={isRegistering}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand/40 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRegistering ? "Connecting to Google…" : "Continue with Google"}
            </button>
          ) : null}

          <Link
            href="/"
            className="mt-8 inline-flex text-sm font-medium text-muted transition-colors hover:text-brand"
          >
            ← Back to homepage
          </Link>
        </div>
      </section>
    </main>
  );
}

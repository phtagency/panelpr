"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, PanelsTopLeft, ShieldCheck } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { describeSignInError } from "@/lib/firebase/sign-in-errors";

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

const benefits = [
  [PanelsTopLeft, "Brand and homepage", "Keep the site current."],
  [FileText, "Content studio", "Draft, review and publish articles."],
  [ShieldCheck, "Role-based access", "Tools match your role."],
];

export default function AdminSignIn({ configurationIssue = false }) {
  const router = useRouter();
  const { login } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [roleRequired, setRoleRequired] = useState(false);

  async function signInWithGoogle() {
    setErrorMessage("");
    setErrorCode("");
    setRoleRequired(false);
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
          setRoleRequired(true);
          return;
        }
        setErrorMessage(session.error);
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Google sign-in failed", error);
      const { message, code } = describeSignInError(error);
      setErrorMessage(message);
      setErrorCode(code);
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative flex min-h-[380px] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_80%_10%,rgb(124_58_237_/_0.22),transparent_38%),linear-gradient(145deg,#111722,#0a0d13)] p-8 text-white sm:p-12 lg:min-h-screen lg:p-16">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_45%,rgb(255_255_255_/_0.025))]" />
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
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-light">
            Panel PR / Workspace
          </p>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.03] font-bold tracking-[-0.04em]">
            The control room for your public presence.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
            Manage your brand, site content, and publishing workflow in one
            focused workspace.
          </p>
          {/* <div className="mt-10 grid max-w-lg gap-3">
            {benefits.map(([Icon, title, description]) => (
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
                  <span className="mt-1 block text-xs text-white/70">{description}</span>
                </span>
              </div>
            ))}
          </div> */}
        </div>

        <p className="relative text-sm text-white/70">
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
            <p className="text-sm font-semibold text-brand-light">Secure sign in</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-[11px] font-semibold text-ink-secondary">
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
            <div className="mt-7">
              <Alert tone="warning" title="Admin sign-in is temporarily unavailable">
                Please try again later or contact the site administrator for help.
              </Alert>
            </div>
          ) : null}

          {errorMessage ? (
            <div className="mt-5">
              <Alert tone="danger">{errorMessage}</Alert>
              {errorCode ? (
                <p className="mt-2 break-all text-[11px] text-muted">
                  Error code: {errorCode}
                </p>
              ) : null}
            </div>
          ) : null}

          {roleRequired ? (
            <div className="mt-5">
              <Alert
                tone="warning"
                title="Your account is registered, but access has not been granted"
              >
                Ask an administrator to give you editor or admin access, then sign
                in again. You can close this tab once you have been added.
              </Alert>
            </div>
          ) : null}

          <Button
            onClick={signInWithGoogle}
            disabled={Boolean(configurationIssue) || isSigningIn}
            loading={isSigningIn}
            className="mt-7 w-full"
          >
            {isSigningIn ? "Connecting to Google…" : "Continue with Google"}
            {!isSigningIn ? <GoogleMark /> : null}
          </Button>

          <div className="mt-6 rounded-control border border-line bg-panel-raised p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-brand-light"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-muted">
                If your account does not have dashboard access yet, we&apos;ll show
                you how to request it.
              </p>
            </div>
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
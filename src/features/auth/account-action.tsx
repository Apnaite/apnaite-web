"use client";

import { Link } from "@/components/ui/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { signInEnabled } from "@/config/features";
import { routes } from "@/config/routes";

import { authMessage } from "./api";
import { useAuth, useSignedInHint } from "./auth-provider";
import { authReturnTo } from "./return-to";

type Props = { className?: string; showDashboard?: boolean };

/**
 * The account links in the site header. With sign-in switched off there is nothing to sign in
 * to, so only visitors who already have an (anonymous) account see a link, to their dashboard.
 */
export function AccountAction({ className, showDashboard = true }: Props) {
  return signInEnabled ? (
    <SignInLinks className={className} showDashboard={showDashboard} />
  ) : showDashboard ? (
    <DashboardLink className={className} />
  ) : null;
}

/** Asks the server nothing: most visitors have no account. */
function DashboardLink({ className }: Props) {
  const hasAccount = useSignedInHint();
  return hasAccount ? (
    <Link href={routes.dashboard} className={className}>
      Dashboard
    </Link>
  ) : null;
}

function SignInLinks({ className, showDashboard }: Props) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    setPending(true);
    try {
      await signOut();
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setPending(false);
    }
  }

  const signIn = (
    <Link
      href={{ pathname: routes.signIn, query: { returnTo: authReturnTo(pathname) } }}
      className={className}
    >
      Sign in
    </Link>
  );
  if (!user) return signIn;

  return (
    <span className="relative inline-flex items-center gap-6">
      {showDashboard && (
        <Link href={routes.dashboard} className={className}>
          Dashboard
        </Link>
      )}
      {/* Signing out of an anonymous account would lose it: there is no way back in. */}
      {user.type === "ANONYMOUS" ? (
        signIn
      ) : (
        <button type="button" onClick={handleSignOut} disabled={pending} className={className}>
          {pending ? "Signing out…" : "Sign out"}
        </button>
      )}
      {error && (
        <span
          role="alert"
          className="absolute top-full right-0 z-20 w-52 rounded-md border border-border bg-inverse p-2 text-left text-xs text-inverse-foreground shadow-popover"
        >
          {error}
        </span>
      )}
    </span>
  );
}

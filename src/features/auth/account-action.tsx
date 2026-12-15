"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { routes } from "@/config/routes";

import { authMessage } from "./api";
import { useAuth } from "./auth-provider";
import { authReturnTo } from "./return-to";

export function AccountAction({ className }: { className?: string }) {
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

  if (!user) {
    return (
      <Link
        href={{ pathname: routes.signIn, query: { returnTo: authReturnTo(pathname) } }}
        className={className}
      >
        Sign in
      </Link>
    );
  }

  return (
    <span className="relative inline-flex items-center gap-6">
      <Link href={routes.myInvitations} className={className}>
        My invitations
      </Link>
      <button type="button" onClick={handleSignOut} disabled={pending} className={className}>
        {pending ? "Signing out…" : "Sign out"}
      </button>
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

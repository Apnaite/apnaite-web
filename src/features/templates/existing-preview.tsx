"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import { readInvitationFragment } from "@/features/invitations/share-link";

const subscribe = () => () => {};
const preview = () =>
  Boolean(readInvitationFragment(window.location.hash)) ||
  (window.self !== window.top &&
    new URLSearchParams(window.location.search).get("editorPreview") === "1");

/** Older invitation links have their details in the URL fragment, only visible to the browser. */
export function ExistingPreview({ children }: { children: ReactNode }) {
  const existing = useSyncExternalStore(subscribe, preview, () => false);
  if (existing) return children;
  return (
    <main id="main" className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-serif text-3xl text-primary">This sample is unavailable</h1>
      <Link
        className="mt-6 inline-block font-semibold underline"
        href={routes.catalogue("unavailable_sample")}
      >
        See available designs
      </Link>
    </main>
  );
}

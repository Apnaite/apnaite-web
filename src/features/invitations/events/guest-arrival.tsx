"use client";

import { useEffect, useState } from "react";

import { isPreviewFrame } from "../components/editor-preview";
import { reportOpened } from "./api";
import type { InvitationViewer } from "./types";

const reported = new Set<string>();

/**
 * Runs on a guest's saved invitation: reports the open (only real browsers run this, so
 * WhatsApp's link preview doesn't count) and, on a personal link, greets the guest by name.
 */
export function GuestArrival({
  linkToken,
  viewer,
}: {
  linkToken: string;
  viewer: InvitationViewer | null;
}) {
  const [greeting, setGreeting] = useState(true);

  useEffect(() => {
    // Once per page load, also under React's development double-run.
    if (!isPreviewFrame() && !reported.has(linkToken)) {
      reported.add(linkToken);
      reportOpened(linkToken);
    }
    const timer = setTimeout(() => setGreeting(false), 6000);
    return () => clearTimeout(timer);
  }, [linkToken]);

  if (!viewer) return null;
  return (
    <p
      className={
        "pointer-events-none fixed inset-x-0 top-4 z-50 mx-auto w-fit max-w-[90vw] rounded-full bg-black/70 px-4 py-2 text-center text-sm text-white shadow-lg backdrop-blur transition-opacity duration-700 " +
        (greeting ? "opacity-100" : "opacity-0")
      }
    >
      {viewer.greeting}, you’re invited
    </p>
  );
}

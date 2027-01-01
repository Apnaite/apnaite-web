"use client";

import { createContext, useContext, type ReactNode } from "react";
import { newId } from "./ids";
import type { EventFunction, InvitationViewer, RsvpReply } from "./types";

export type RsvpLink = {
  token: string;
  title: string;
  viewer: InvitationViewer | null;
  functions: Required<Pick<EventFunction, "id" | "name" | "date" | "startTime">>[];
};

const LinkContext = createContext<RsvpLink | null>(null);

/** Only a saved guest page can opt into live replies. Samples and legacy URLs never get a link. */
export function GuestRsvp({ link, children }: { link: RsvpLink; children: ReactNode }) {
  return <LinkContext value={link}>{children}</LinkContext>;
}

export function useRsvpLink() {
  return useContext(LinkContext);
}

// Personal links already identify one household. Each browser on a shared link needs a separate
// editing key. Keep it off URLs and don't store reply text or fall back to another guest's draft.
export async function replyKey(link: RsvpLink) {
  if (link.viewer) return "";
  const storage = "apnaite:rsvp-key:" + link.token;
  function getOrCreate() {
    const existing = localStorage.getItem(storage);
    if (existing) return existing;
    const key = crypto.randomUUID?.() ?? newId();
    localStorage.setItem(storage, key);
    return key;
  }
  try {
    return navigator.locks ? await navigator.locks.request(storage, getOrCreate) : getOrCreate();
  } catch {
    throw new Error(
      "Allow site storage to reply to this shared link, or ask your host for a personal link.",
    );
  }
}

export async function requestReply(
  token: string,
  key: string,
  body?: Omit<RsvpReply, "updatedAt">,
): Promise<RsvpReply | null> {
  let response: Response;
  try {
    response = await fetch("/api/invites/" + encodeURIComponent(token) + "/rsvp", {
      method: body ? "PUT" : "GET",
      cache: "no-store",
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(key && { "X-RSVP-Key": key }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout?.(15000),
    });
  } catch {
    throw new Error("We couldn’t reach the invitation. Check your connection and try again.");
  }
  if (response.status === 404)
    throw new Error("This invitation link is no longer available. Ask your host for a new link.");
  if (response.status === 429) throw new Error("Please wait a moment before trying again.");
  if (response.status === 400 || response.status === 409) {
    throw new Error(
      "Check your reply and guest counts. If the invitation changed, refresh this page.",
    );
  }
  if (!response.ok) throw new Error("RSVPs are temporarily unavailable. Please try again.");
  let reply: RsvpReply | null;
  try {
    reply = response.status === 204 ? null : await response.json();
  } catch {
    throw new Error("We couldn’t confirm your RSVP. Please try again.");
  }
  if (!reply && body) throw new Error("We couldn’t confirm your reply. Please try again.");
  return reply;
}

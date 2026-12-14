/** Server-side reads from the invitations API. Import only from server components. */
import { cache } from "react";

import type { InvitationView } from "./types";

function apiOrigin() {
  return new URL(process.env.APNAITE_API_ORIGIN ?? "http://127.0.0.1:3001").origin;
}

/**
 * The invitation behind a guest link, or null when the link doesn't exist, was revoked or the
 * invitation was deleted. Never cached: guests must see edits at once. Wrapped in `cache` so
 * the page and its metadata share one request.
 */
export const getInvitation = cache(async (token: string) => {
  const response = await fetch(`${apiOrigin()}/api/invites/${encodeURIComponent(token)}`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The invitations API answered ${response.status}.`);
  return (await response.json()) as InvitationView;
});

import type {
  Audience,
  CreatedEvent,
  EventContent,
  GuestInput,
  GuestList,
  ManagedEvent,
  MyInvitation,
  RsvpDashboard,
  Side,
} from "./types";

export class InvitationApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "InvitationApiError";
  }
}

const messages: Record<number, string> = {
  404: "This edit link isn’t valid, or the invitation (or this guest or group) was deleted.",
  409: "This invitation was changed in another tab or device. Reload to see the latest version.",
  429: "Too many invitations from this network. Try again in an hour.",
};
const unavailable = "Invitations are temporarily unavailable. Please try again.";

async function request<T>(path: string, init: RequestInit & { manageToken?: string } = {}) {
  const { manageToken, headers, ...rest } = init;
  let response: Response;
  try {
    response = await fetch("/api" + path, {
      ...rest,
      cache: "no-store",
      credentials: "include",
      headers: {
        ...(rest.body ? { "Content-Type": "application/json" } : {}),
        ...(manageToken ? { "X-Manage-Token": manageToken } : {}),
        ...headers,
      },
    });
  } catch {
    throw new InvitationApiError(0, unavailable);
  }
  if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T;

  const error = (await response.json().catch(() => null)) as { message?: unknown } | null;
  const message =
    response.status === 400 && typeof error?.message === "string"
      ? "Check the details: " + error.message
      : // A 409 from the guest list says what clashed ("There is already a group called …").
        response.status === 409 &&
          typeof error?.message === "string" &&
          !path.match(/^\/events\/[^/]+$/)
        ? error.message
        : (messages[response.status] ?? unavailable);
  throw new InvitationApiError(response.status, message);
}

export function createEvent(templateId: string, content: EventContent) {
  return request<CreatedEvent>("/events", {
    method: "POST",
    body: JSON.stringify({ templateId, ...content }),
  });
}

/** Invitations the signed-in host owns or edits, newest first. */
export function myInvitations() {
  return request<MyInvitation[]>("/events/mine");
}

/** With an empty manage token the session cookie decides, for invitations in the host's account. */
export function getEvent(eventId: string, manageToken: string) {
  return request<ManagedEvent>("/events/" + encodeURIComponent(eventId), { manageToken });
}

export function replaceEvent(
  eventId: string,
  manageToken: string,
  revision: number,
  content: EventContent,
) {
  return request<ManagedEvent>("/events/" + encodeURIComponent(eventId), {
    method: "PUT",
    manageToken,
    body: JSON.stringify({ revision, ...content }),
  });
}

export function deleteEvent(eventId: string, manageToken: string) {
  return request<void>("/events/" + encodeURIComponent(eventId), {
    method: "DELETE",
    manageToken,
  });
}

// ------------------------------------------------------------------ guest list

function eventPath(eventId: string, rest: string) {
  return "/events/" + encodeURIComponent(eventId) + rest;
}

export function getRsvps(eventId: string, manageToken: string, signal: AbortSignal) {
  return request<RsvpDashboard>(eventPath(eventId, "/rsvps"), { manageToken, signal });
}

/** Calls for one event's guest list, all with its manage token. */
export function guestListApi(eventId: string, manageToken: string) {
  const call = <T>(method: string, rest: string, body?: unknown) =>
    request<T>(eventPath(eventId, rest), {
      method,
      manageToken,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const id = encodeURIComponent;

  return {
    list: () => call<GuestList>("GET", "/guests"),
    setAudience: (functionId: string, audience: Audience) =>
      call<void>("PATCH", "/functions/" + id(functionId), { audience }),
    createGroup: (group: { name: string; side?: Side; functionIds: string[] }) =>
      call<{ id: string }>("POST", "/groups", group),
    updateGroup: (groupId: string, group: { name?: string; functionIds?: string[] }) =>
      call<void>("PATCH", "/groups/" + id(groupId), group),
    deleteGroup: (groupId: string) => call<void>("DELETE", "/groups/" + id(groupId)),
    newGroupLink: (groupId: string) =>
      call<{ linkToken: string }>("POST", "/groups/" + id(groupId) + "/new-link"),
    createGuests: (guests: GuestInput[]) =>
      call<{
        created: { id: string; name: string }[];
        skipped: { name: string; phone: string; existingGuest: string }[];
      }>("POST", "/guests", { guests }),
    updateGuest: (guestId: string, guest: GuestInput) =>
      call<void>("PATCH", "/guests/" + id(guestId), guest),
    deleteGuest: (guestId: string) => call<void>("DELETE", "/guests/" + id(guestId)),
    newGuestLink: (guestId: string) =>
      call<{ linkToken: string }>("POST", "/guests/" + id(guestId) + "/new-link"),
    markSent: (guestId: string) =>
      call<{ lastSentAt: string }>("POST", "/guests/" + id(guestId) + "/sent"),
  };
}

export type GuestListApi = ReturnType<typeof guestListApi>;

/** Tells the server a guest opened their link. Fire and forget. */
export function reportOpened(linkToken: string) {
  void fetch("/api/invites/" + encodeURIComponent(linkToken) + "/opened", {
    method: "POST",
    keepalive: true,
  }).catch(() => undefined);
}

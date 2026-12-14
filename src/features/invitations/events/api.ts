import type { CreatedEvent, EventContent, ManagedEvent } from "./types";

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
  404: "This edit link isn’t valid, or the invitation was deleted.",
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
      : (messages[response.status] ?? unavailable);
  throw new InvitationApiError(response.status, message);
}

export function createEvent(templateId: string, content: EventContent) {
  return request<CreatedEvent>("/events", {
    method: "POST",
    body: JSON.stringify({ templateId, ...content }),
  });
}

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

/** Calls for the host's dashboard: drafts and viewed designs (backend/src/dashboard). */

export type TemplateRef = { templateId: string; templateSlug: string; templateTitle: string };
export type DraftSummary = TemplateRef & { title: string | null; updatedAt: string };
export type SavedDraft = DraftSummary & { details: unknown };
export type ViewedDesign = TemplateRef & { viewedAt: string };

export class DashboardApiError extends Error {
  constructor(readonly status: number) {
    super("The dashboard request failed with status " + status + ".");
    this.name = "DashboardApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch("/api/me" + path, {
      ...init,
      cache: "no-store",
      credentials: "include",
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new DashboardApiError(0);
  }
  if (!response.ok) throw new DashboardApiError(response.status);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const draftPath = (templateId: string) => "/drafts/" + encodeURIComponent(templateId);

export function listDrafts() {
  return request<DraftSummary[]>("/drafts");
}

/** The signed-in host's draft for one design, or null when there is none. */
export async function getDraft(templateId: string) {
  return (await request<{ draft: SavedDraft | null }>(draftPath(templateId))).draft;
}

/** `keepalive` lets a save finish while the page is closing. */
export function saveDraft(templateId: string, title: string, details: unknown, keepalive = false) {
  return request<void>(draftPath(templateId), {
    method: "PUT",
    keepalive,
    body: JSON.stringify({ title, details }),
  });
}

export function deleteDraft(templateId: string) {
  return request<void>(draftPath(templateId), { method: "DELETE" });
}

export function listViewed() {
  return request<ViewedDesign[]>("/viewed");
}

/** Tells the server the signed-in host opened a design. Fire and forget. */
export function reportViewed(templateId: string) {
  void fetch("/api/me/viewed/" + encodeURIComponent(templateId), {
    method: "PUT",
    credentials: "include",
    keepalive: true,
  }).catch(() => undefined);
}

"use client";

import { track } from "@/lib/analytics";
import { useRef, useState } from "react";

import { useAuth } from "@/features/auth/auth-provider";

import { createEvent, deleteEvent, InvitationApiError, replaceEvent } from "./api";
import type { EventContent } from "./types";

/** A saved invitation the editor can keep updating. */
export type Published = {
  eventId: string;
  manageToken: string;
  linkToken: string;
  revision: number;
};

type Saved = Published & { content: string };

export type Publishing = ReturnType<typeof usePublishing>;

/**
 * Saves an editor's invitation: the first save creates it (and its guest link), later saves
 * replace its content on the same link. `initial` is an invitation opened from its edit link.
 */
export function usePublishing(
  templateId: string,
  initial?: { published: Published; content: EventContent },
) {
  const [saved, setSaved] = useState<Saved | null>(
    initial ? { ...initial.published, content: JSON.stringify(initial.content) } : null,
  );
  const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
  const [error, setError] = useState<string>();
  const [deleted, setDeleted] = useState(false);
  // Keep the host's wording across preview remounts, separate from the public invitation.
  const [messageDraft, setMessageDraft] = useState<{ source: string; text: string }>();
  const working = useRef(false);
  const { ensureAccount } = useAuth();

  function isSaved(content: EventContent) {
    return saved?.content === JSON.stringify(content);
  }

  async function run(kind: "saving" | "deleting", task: () => Promise<void>) {
    if (working.current) return false;
    working.current = true;
    setBusy(kind);
    setError(undefined);
    try {
      await task();
      return true;
    } catch (cause) {
      setError(
        cause instanceof InvitationApiError
          ? cause.message
          : "Something went wrong. Please try again.",
      );
      return false;
    } finally {
      working.current = false;
      setBusy(null);
    }
  }

  function save(content: EventContent) {
    return run("saving", async () => {
      const key = JSON.stringify(content);
      if (saved) {
        const updated = await replaceEvent(
          saved.eventId,
          saved.manageToken,
          saved.revision,
          content,
        );
        setSaved({ ...saved, revision: updated.revision, content: key });
      } else {
        // A visitor with no account gets an anonymous one, so the invitation has an owner and
        // shows in their dashboard. If that fails it still works through its private edit link.
        await ensureAccount().catch(() => undefined);
        const created = await createEvent(templateId, content);
        track("Created Invitation", { source: "editor", template_id: templateId });
        setSaved({ ...created, content: key });
        setDeleted(false);
      }
    });
  }

  function remove() {
    return run("deleting", async () => {
      if (!saved) return;
      await deleteEvent(saved.eventId, saved.manageToken);
      setSaved(null);
      setMessageDraft(undefined);
      setDeleted(true);
    });
  }

  return { saved, busy, error, deleted, isSaved, save, remove, messageDraft, setMessageDraft };
}

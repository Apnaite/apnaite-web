"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/features/auth/auth-provider";

import { deleteDraft, getDraft, reportViewed, saveDraft } from "./api";

/** How long after the last change a draft is saved. */
const saveDelay = 1200;

export type DraftStatus = "off" | "ready" | "restored" | "saving" | "saved" | "failed";

/**
 * Keeps an editor's unpublished details in the host's account, so they can leave and continue
 * from their dashboard. Loads the draft once, then saves a moment after each change. A visitor
 * with no account gets an anonymous one on their first save.
 * Does nothing when `enabled` is false (a published invitation).
 */
export function useDraft<T>({
  templateId,
  enabled,
  value,
  title,
  read,
  onRestore,
}: {
  templateId: string;
  enabled: boolean;
  /** The editor's fields. Must turn into JSON. */
  value: T;
  /** Shown in the dashboard: the names or title typed so far. */
  title: string;
  /** Checks details that came back from the server. Null when they can't be used. */
  read: (details: unknown) => T | null;
  onRestore: (value: T) => void;
}) {
  const { status: session, ensureAccount } = useAuth();
  const signedIn = session === "signed-in";
  const json = JSON.stringify(value);
  const [progress, setProgress] = useState<Exclude<DraftStatus, "off">>("ready");
  // The design whose draft has been looked up. Until then nothing is saved over it.
  const [loadedFor, setLoadedFor] = useState<string>();
  // The editor before anything was typed: never worth saving on its own.
  const [pristine, setPristine] = useState(json);
  // What the server holds, or null when it holds no draft.
  const [stored, setStored] = useState<string | null>(null);
  const latest = useRef({ json, title, pristine, signedIn, read, onRestore });
  const timer = useRef<number>(undefined);
  // This editor started the account with its first save, so there is no older draft to load.
  const startedAccount = useRef(false);
  // Signed out, there is no draft to look up: the first save starts the account.
  const ready = enabled && (signedIn ? loadedFor === templateId : session === "signed-out");

  useEffect(() => {
    latest.current = { json, title, pristine, signedIn, read, onRestore };
  });

  useEffect(() => {
    if (!enabled || !signedIn || startedAccount.current) return;
    let current = true;
    // When this fails the editor still works. Saving could overwrite the draft, so it stays off.
    void getDraft(templateId).then(
      (draft) => {
        if (!current) return;
        const saved = draft && latest.current.read(draft.details);
        // What the host typed while the draft was loading is kept, and saved over it.
        const restore = saved && latest.current.json === latest.current.pristine;
        if (restore) latest.current.onRestore(saved);
        setStored(saved ? JSON.stringify(restore ? saved : draft.details) : null);
        setProgress(restore ? "restored" : "ready");
        setLoadedFor(templateId);
      },
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [enabled, signedIn, templateId]);

  const send = useCallback(
    async (keepalive = false) => {
      const { json, title, signedIn } = latest.current;
      setProgress("saving");
      try {
        if (!signedIn) {
          startedAccount.current = true;
          const { created } = await ensureAccount();
          // The visitor opened this design before they had an account to remember it for.
          if (created) reportViewed(templateId);
          setLoadedFor(templateId);
        }
        await saveDraft(templateId, title, JSON.parse(json), keepalive);
        setStored(json);
        // A newer change is already waiting for its own save.
        setProgress(latest.current.json === json ? "saved" : "saving");
      } catch {
        setProgress("failed");
      }
    },
    [templateId, ensureAccount],
  );

  const changed = json !== stored && (json !== pristine || stored !== null);

  useEffect(() => {
    if (!ready || !changed) return;
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      void send();
    }, saveDelay);
    return () => {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    };
  }, [ready, changed, json, title, send]);

  // Leaving before the delay ran out: save now.
  useEffect(() => {
    if (!ready || !changed) return;
    const flush = () => void send(true);
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [ready, changed, send]);

  // Going to another page of the site (no pagehide): save what the timer was still waiting for.
  const pending = useRef(false);
  useEffect(() => {
    pending.current = ready && changed;
  });
  useEffect(
    () => () => {
      if (pending.current) void send(true);
    },
    [send],
  );

  /** Deletes the draft. `next` is the empty editor the host starts over with. */
  const discard = useCallback(
    async (next: T) => {
      window.clearTimeout(timer.current);
      pending.current = false;
      setPristine(JSON.stringify(next));
      setStored(null);
      setProgress("ready");
      await deleteDraft(templateId).catch(() => undefined);
    },
    [templateId],
  );

  const status: DraftStatus = ready ? progress : "off";
  return { status, hasDraft: ready && stored !== null, discard };
}

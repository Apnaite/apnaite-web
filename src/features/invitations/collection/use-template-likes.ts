import { track, type TemplateAction } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";

import { signedInHint, useAuth } from "@/features/auth/auth-provider";

const endpoint = "/api/me/likes";
type Change = {
  id: string;
  enabled: boolean;
  context?: TemplateAction;
  via?: "button" | "double_tap";
};
type Likes = {
  owner?: string;
  saved?: string[];
  edits: Record<string, boolean>;
  totals?: Record<string, { count: number; enabled: boolean }>;
  failedRead?: boolean;
  failedWrite?: Change;
};

export function useTemplateLikes() {
  const { user, status, ensureAccount, refreshSession } = useAuth();
  const owner = user?.id;
  const [list, setList] = useState<Likes>({ owner, edits: {} });
  const [revision, setRevision] = useState(0);
  const pending = useRef(new Map<string, Change>());

  // Carry the first tap into the new anonymous account. A sign-out or account
  // switch must instead discard all of the previous owner's reactions.
  if (list.owner !== owner) {
    setList(list.owner ? { owner, edits: {} } : { ...list, owner });
  }

  useEffect(() => {
    function changed(event: StorageEvent) {
      if (event.key === signedInHint || event.key === null) void refreshSession();
    }
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [refreshSession]);

  useEffect(() => {
    if (!owner) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const response = await fetch(endpoint, { credentials: "include", cache: "no-store", signal });
      if (!response.ok) throw new Error("Likes unavailable.");
      const saved: string[] = await response.json();
      if (!signal.aborted) setList((state) => ({ ...state, saved, failedRead: false }));
    }
    void load().catch(() => {
      if (!signal.aborted) setList((state) => ({ ...state, failedRead: true }));
    });
    return () => controller.abort();
  }, [owner, revision]);

  useEffect(() => {
    const requests = pending.current;
    if (owner) return () => requests.clear();
  }, [owner]);

  // Keep edits on top of the initial GET, even if it arrives after a fast PUT.
  const liked = new Set(list.saved);
  for (const [id, enabled] of Object.entries(list.edits)) {
    if (enabled) liked.add(id);
    else liked.delete(id);
  }

  async function save(
    id: string,
    enabled: boolean,
    context?: TemplateAction,
    via: Change["via"] = "button",
  ) {
    setList((state) => ({
      ...state,
      edits: { ...state.edits, [id]: enabled },
      failedWrite: undefined,
    }));
    const running = pending.current.get(id);
    if (running) {
      running.enabled = enabled;
      running.context = context;
      running.via = via;
      return;
    }
    const change: Change = { id, enabled, context, via };
    pending.current.set(id, change);
    let previous = list.edits[id];
    try {
      await ensureAccount();
      // Serialize changes per template. Rapid taps can update the destination
      // without a late response overwriting the newest tap.
      while (pending.current.get(id) === change) {
        const target = change.enabled;
        const action = change.context;
        const method = change.via;
        const response = await fetch(endpoint + "/" + encodeURIComponent(id), {
          method: target ? "PUT" : "DELETE",
          credentials: "include",
        });
        if (!response.ok) throw new Error("Like could not be saved.");
        if (pending.current.get(id) !== change) return;
        if (target && action) track("Liked Template", { ...action, via: method });
        const header = response.headers.get("X-Template-Likes");
        if (header !== null && /^\d+$/.test(header)) {
          setList((state) => ({
            ...state,
            totals: { ...state.totals, [id]: { count: Number(header), enabled: target } },
          }));
        }
        if (target === change.enabled) break;
        previous = target;
      }
    } catch {
      if (pending.current.get(id) !== change) return;
      setList((state) => {
        const edits = { ...state.edits };
        if (previous === undefined) delete edits[id];
        else edits[id] = previous;
        return { ...state, edits, failedWrite: change };
      });
    } finally {
      if (pending.current.get(id) === change) pending.current.delete(id);
    }
  }

  function retry() {
    if (list.failedWrite) {
      void save(
        list.failedWrite.id,
        list.failedWrite.enabled,
        list.failedWrite.context,
        list.failedWrite.via,
      );
      return;
    }
    void refreshSession().then(() => setRevision((n) => n + 1));
  }

  const error = list.failedWrite
    ? "Couldn’t update your like."
    : list.failedRead || status === "unavailable"
      ? "Couldn’t load your likes."
      : undefined;
  return {
    liked: [...liked],
    // A rapid second tap can be newer than the last server acknowledgment.
    count(id: string, initial = 0) {
      const snapshot = list.totals?.[id];
      const previous = snapshot?.enabled ?? list.saved?.includes(id) ?? false;
      return Math.max(0, (snapshot?.count ?? initial) + Number(liked.has(id)) - Number(previous));
    },
    toggle: (id: string, context?: TemplateAction) => void save(id, !liked.has(id), context),
    like: (id: string, context: TemplateAction) => {
      if (!liked.has(id)) void save(id, true, context, "double_tap");
    },
    error,
    retry,
    loading: status === "loading" || (!!owner && !list.saved && !list.failedRead),
  };
}

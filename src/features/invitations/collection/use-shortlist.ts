import { track, type TemplateAction } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";

import { signedInHint, useAuth } from "@/features/auth/auth-provider";
import type { Item } from "./content";

const endpoint = "/api/me/shortlist";
const legacyKey = "apnaite:shortlist:v1";
const ownerKey = legacyKey + ":owner";

async function request(method: "GET" | "PUT" | "DELETE", id = "", signal?: AbortSignal) {
  const response = await fetch(endpoint + (id ? "/" + encodeURIComponent(id) : ""), {
    method,
    credentials: "include",
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("Shortlist request failed.");
  return response;
}

// Only claim the old browser list for one account. Keep unknown or disabled
// entries and never clear anything until the corresponding server save succeeds.
function legacyList(items: Item[], owner?: string) {
  try {
    const claimed = localStorage.getItem(ownerKey);
    if (claimed && claimed !== owner) return;
    const raw = localStorage.getItem(legacyKey);
    if (!raw) return;
    const keys: unknown = JSON.parse(raw);
    if (!Array.isArray(keys) || !keys.every((key) => typeof key === "string")) return;
    const ids = new Map(
      items.map((item) => [
        (item.kind === "video" ? "film:" : "") + item.design.id,
        item.templateId,
      ]),
    );
    const matches = [...new Set(keys)].flatMap((key) => {
      const id = ids.get(key);
      return id ? [id] : [];
    });
    if (!matches.length) return;
    if (owner && !claimed) localStorage.setItem(ownerKey, owner);
    return { raw, matches, remaining: keys.filter((key) => !ids.has(key)) };
  } catch {
    // Blocked storage or a malformed old list cannot prevent normal server use.
  }
}

type Snapshot = { owner?: string; ids: string[]; failed?: boolean };

export function useShortlist(items: Item[]) {
  const { status, user, ensureAccount, refreshSession } = useAuth();
  const owner = user?.id;
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [revision, setRevision] = useState(0);
  const [firstWrites, setFirstWrites] = useState(0);
  const [saving, setSaving] = useState<string[]>([]);
  const [writeError, setWriteError] = useState(false);
  const pending = useRef(new Set<string>());
  const current = snapshot?.owner === owner ? snapshot : undefined;
  const loading = status === "loading" || (status === "signed-in" && !current);

  useEffect(() => {
    function changed(event: StorageEvent) {
      if (event.key === signedInHint || event.key === null) void refreshSession();
    }
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [refreshSession]);

  useEffect(() => {
    // Wait for the first anonymous save before reading its newly created list.
    if (firstWrites || status === "loading" || status === "unavailable") return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const legacy = legacyList(items, owner);
      if (!owner) {
        // An import is a first save. Ordinary browsing never creates an account.
        if (legacy) await ensureAccount();
        return;
      }
      const response = await request("GET", "", signal);
      const ids = new Set<string>(await response.json());
      if (legacy) {
        for (const id of legacy.matches) {
          if (ids.has(id)) continue;
          await request("PUT", id, signal);
          ids.add(id);
        }
        if (
          !signal.aborted &&
          localStorage.getItem(legacyKey) === legacy.raw &&
          localStorage.getItem(ownerKey) === owner
        ) {
          if (legacy.remaining.length) {
            localStorage.setItem(legacyKey, JSON.stringify(legacy.remaining));
          } else {
            localStorage.removeItem(legacyKey);
            localStorage.removeItem(ownerKey);
          }
        }
      }
      if (!signal.aborted) setSnapshot({ owner, ids: [...ids] });
    }
    void load().catch(() => {
      if (!signal.aborted) setSnapshot({ owner, ids: [], failed: true });
    });
    return () => controller.abort();
  }, [items, owner, status, ensureAccount, revision, firstWrites]);

  function retry() {
    setSnapshot(undefined);
    setWriteError(false);
    void refreshSession().then(() => setRevision((n) => n + 1));
  }

  const failed = current?.failed || status === "unavailable";
  const saved = current?.ids ?? [];
  async function toggle(id: string, context?: TemplateAction) {
    if (loading || failed || pending.current.has(id)) return;
    if (!owner) setFirstWrites((n) => n + 1);
    pending.current.add(id);
    setSaving([...pending.current]);
    setWriteError(false);
    const remove = saved.includes(id);
    try {
      await ensureAccount();
      await request(remove ? "DELETE" : "PUT", id);
      if (!remove && context) track("Shortlisted Template", context);
      if (owner) {
        setSnapshot((list) => {
          if (list?.owner !== owner) return list;
          const ids = new Set(list.ids);
          if (remove) ids.delete(id);
          else ids.add(id);
          return { owner, ids: [...ids] };
        });
      }
    } catch {
      setWriteError(true);
    } finally {
      if (!owner) setFirstWrites((n) => n - 1);
      pending.current.delete(id);
      setSaving([...pending.current]);
    }
  }

  return { saved, saving, toggle, loading, failed, writeError, retry };
}

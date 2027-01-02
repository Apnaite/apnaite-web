import Image from "next/image";
import { useEffect, useState } from "react";

import { signedInHint, useAuth, useSignedInHint } from "@/features/auth/auth-provider";
import { listDrafts, type DraftSummary } from "@/features/dashboard/api";

import { homeStart } from "../../content";
import type { DraftDesign } from "../../home-designs";
import { ArchFrame } from "../palace/arch-frame";
import styles from "./arrival.module.css";

type HomeDraft = DraftDesign & DraftSummary;

/** The dashboard returns the current account's summaries newest first, including anonymous hosts. */
export function useHomeDraft(hasSession: boolean, designs?: Record<string, DraftDesign>) {
  // The browser may have started an account after this page was cached for Back navigation.
  const savedSession = useSignedInHint();
  const { user, refreshSession } = useAuth({ checkSession: hasSession || savedSession });
  const [saved, setSaved] = useState<{ owner: string; draft: HomeDraft }>();

  useEffect(() => {
    function sessionChanged(event: StorageEvent) {
      if (event.key === signedInHint || event.key === null) {
        setSaved(undefined);
        void refreshSession();
      }
    }
    window.addEventListener("storage", sessionChanged);
    return () => window.removeEventListener("storage", sessionChanged);
  }, [refreshSession]);

  useEffect(() => {
    if (!user || !designs) return;
    const owner = user.id;
    let revision = 0;
    const load = async () => {
      const request = ++revision;
      const summaries = await listDrafts().catch(() => []);
      if (request !== revision) return;
      const latest = summaries.find(
        (draft) => designs[draft.templateId]?.slug === draft.templateSlug,
      );
      setSaved(latest ? { owner, draft: { ...designs[latest.templateId], ...latest } } : undefined);
    };
    function returned() {
      if (!document.hidden) void load();
    }
    void load();
    document.addEventListener("visibilitychange", returned);
    return () => {
      revision++;
      document.removeEventListener("visibilitychange", returned);
    };
  }, [user, designs]);

  return {
    draft: saved && saved.owner === user?.id ? saved.draft : undefined,
    registered: user?.type === "REGISTERED",
  };
}

export function DraftCard({ draft }: { draft: HomeDraft }) {
  return (
    <div className={styles.draft}>
      <ArchFrame shape="short" className={styles.draftCover}>
        <Image src={draft.poster} alt="" fill sizes="108px" className="object-cover" />
      </ArchFrame>
      <div className="min-w-0">
        <span className={styles.draftLabel}>{homeStart.resume.label}</span>
        <h2 className="line-clamp-2 font-serif font-medium wrap-anywhere">
          {draft.title?.trim() || homeStart.resume.untitled}
        </h2>
        <span className="block truncate text-sm">{draft.templateTitle}</span>
      </div>
    </div>
  );
}

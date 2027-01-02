"use client";

import {
  ArrowUpRight,
  Check,
  ChevronRight,
  ClipboardCheck,
  Link2,
  Pencil,
  Settings2,
  UserRoundPlus,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Dialog } from "@/components/ui";
import { Link } from "@/components/ui/link";
import { track } from "@/lib/analytics";
import { weddingDateLabel } from "../bloom/calendar";
import type { EventContent } from "./types";
import s from "./share-invitation.module.css";

type Props = {
  content: EventContent;
  guestUrl: string;
  whatsappUrl: string;
  rsvpUrl: string;
  guestsUrl: string;
  isLocal: boolean;
  messageFields: ReactNode;
  messageChanged: boolean;
  needsRecovery: boolean;
  busy: boolean;
  onEdit: () => void;
  onCloseManagement: () => void;
  children: ReactNode;
};

function Celebration() {
  return (
    <svg
      aria-hidden
      className={s.seal}
      viewBox="0 0 142 64"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <circle cx="71" cy="32" r="26" fill="#f6eed7" />
      <circle cx="71" cy="32" r="22" strokeOpacity=".52" />
      <path
        className={s.tick}
        d="m60 32 7 7 15-15"
        pathLength="1"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(142) scale(-1 1)" : undefined}>
          <g className={s.leaf} strokeWidth="1.4">
            <path d="M50 54C34 51 23 42 18 31M36 48q-9 2-15-4 7-1 15 4Zm-7-6q-2-7-1-11 5 4 1 11ZM22 38q-8-1-11-6 6 0 11 6Zm-3-6q-6-3-5-9 5 2 5 9Z" />
          </g>
          <g className={s.stars} fill="currentColor" stroke="none">
            <path d="M31 9q1 8 7 8-6 0-7 8-1-8-7-8 6 0 7-8Z" />
            <circle cx="43" cy="8" r="1.6" />
            <circle cx="7" cy="40" r="1.4" />
            <circle cx="39" cy="33" r="1.4" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function CopyInvitation({ guestUrl }: { guestUrl: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (status === "manual") {
      input.current?.focus();
      input.current?.select();
    }
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(guestUrl);
      track("Copied Guest Link", { source: "publish" });
      setStatus("copied");
    } catch {
      setStatus("manual");
      input.current?.select();
    }
  }

  return (
    <>
      <button type="button" className={s.copy} onClick={copy} aria-live="polite">
        {status === "copied" ? (
          <>
            <Check aria-hidden /> Link copied
          </>
        ) : (
          <>
            <Link2 aria-hidden /> Copy invitation link
          </>
        )}
      </button>
      {status === "manual" && (
        <label className={s.manual}>
          Copy the selected guest link
          <input ref={input} value={guestUrl} readOnly onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </>
  );
}

/** The guest link is the only URL offered for sharing. Private controls stay in a separate dialog. */
export function ShareInvitation({
  content,
  guestUrl,
  whatsappUrl,
  rsvpUrl,
  guestsUrl,
  isLocal,
  messageFields,
  messageChanged,
  needsRecovery,
  busy,
  onEdit,
  onCloseManagement,
  children,
}: Props) {
  const [dialog, setDialog] = useState<"message" | "manage" | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className={s.share}>
      <Celebration />
      <h1 id="invitation-editor-title" tabIndex={-1} ref={title}>
        Your invitation is ready!
      </h1>
      <p className={s.names}>{content.title}</p>
      <p className={s.meta}>
        {content.date && <span>{weddingDateLabel(content.date)}</span>}
        <span>{content.venue.name}</span>
      </p>
      <div className={s.actions}>
        <Link
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          prefetch={false}
          className={s.whatsapp}
          onClick={() => track("Started WhatsApp Share", { source: "publish" })}
        >
          <svg aria-hidden viewBox="0 0 24 24" fill="none">
            <path
              d="M3.8 17.1a9.8 9.8 0 1 1 3.4 3.4L2 22l1.8-4.9Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              fill="currentColor"
              d="M9.5 6.8c-.2-.4-.4-.5-.8-.5h-.8C7.1 6.3 6 7.8 6 9c0 2.8 4.3 8.3 9 8.5 1.6.1 3.1-1 3.2-2.5.1-.4 0-.7-.4-.9L15 12.8c-.4-.2-.6-.1-.9.3l-1 1.2c-.2.2-.4.2-.7.1a9.4 9.4 0 0 1-3.6-3.2c-.2-.3-.2-.5 0-.7l.9-1.1c.2-.3.3-.6.1-1L9.5 6.8Z"
            />
          </svg>
          Share on WhatsApp
        </Link>
        <CopyInvitation guestUrl={guestUrl} />
      </div>
      <button className={s.personalise} type="button" onClick={() => setDialog("message")}>
        <Pencil size={15} aria-hidden /> Personalise message
      </button>
      {messageChanged && (
        <p className={s.warning} role="status">
          Details changed. Check your WhatsApp message before sharing.
        </p>
      )}
      {isLocal && <p className={s.local}>Local preview · This link works on this computer only.</p>}
      {needsRecovery && (
        <button type="button" className={s.warning} onClick={() => setDialog("manage")}>
          Save your private edit link before leaving this page.
        </button>
      )}
      <div className={s.links}>
        <Link href={guestsUrl} target="_blank" rel="noreferrer" prefetch={false}>
          <UserRoundPlus aria-hidden /> Invite specific guests <ArrowUpRight aria-hidden />
        </Link>
        <Link href={rsvpUrl} target="_blank" rel="noreferrer" prefetch={false}>
          <ClipboardCheck aria-hidden /> View RSVPs <ArrowUpRight aria-hidden />
        </Link>
        <button type="button" onClick={() => setDialog("manage")}>
          <Settings2 aria-hidden /> Manage invitation <ChevronRight aria-hidden />
        </button>
      </div>

      <Dialog
        open={dialog === "message"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        className={s.modal}
        aria-labelledby="message-title"
        closeLabel="Close message editor"
      >
        <div className={s.inside}>
          <h2 id="message-title">Personalise message</h2>
          {messageFields}
          <button type="button" className={s.done} onClick={() => setDialog(null)}>
            Done
          </button>
        </div>
      </Dialog>
      <Dialog
        open={dialog === "manage"}
        onOpenChange={(open) => {
          if (!open) {
            setDialog(null);
            onCloseManagement();
          }
        }}
        className={s.modal}
        aria-labelledby="manage-title"
        closeLabel="Close management"
      >
        <div className={s.inside}>
          <h2 id="manage-title">Manage invitation</h2>
          <button type="button" className={s.edit} onClick={onEdit} disabled={busy}>
            <Pencil size={16} aria-hidden /> Edit details
          </button>
          <p className={s.hint}>Saved changes appear on the same guest link.</p>
          {children}
        </div>
      </Dialog>
    </div>
  );
}

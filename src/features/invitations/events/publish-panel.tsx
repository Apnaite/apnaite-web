"use client";

import { track } from "@/lib/analytics";
import { Check, KeyRound, Link2, MessageCircle, Trash2, UsersRound } from "lucide-react";
import { Link } from "@/components/ui/link";
import { useId, useRef, useState } from "react";

import { Button, Field, Input, Label, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/auth-provider";

import type { EventContent } from "./types";
import type { Publishing } from "./use-publishing";

type Props = {
  publishing: Publishing;
  /** The invitation as it is in the preview. */
  content: EventContent;
  /** Default WhatsApp text. The guest link is appended only when ready to share. */
  shareMessage: string;
  isLocal: boolean;
  onDeleted?: () => void;
};

function CopyField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      if (label === "Guest link") track("Copied Guest Link", { source: "publish" });
      setStatus("Copied.");
    } catch {
      input.current?.focus();
      input.current?.select();
      setStatus("The link is selected. Copy it from the field.");
    }
  }

  return (
    <div className="grid gap-2">
      <Field label={label} hint={hint}>
        <Input
          ref={input}
          value={value}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      </Field>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={copy}
        className="justify-self-start"
      >
        <Link2 aria-hidden /> Copy {label.toLowerCase()}
      </Button>
      <p role="status" className="text-xs text-success empty:hidden">
        {status}
      </p>
    </div>
  );
}

/** "Share your invitation": saves it, then offers the guest link and the private edit link. */
export function PublishPanel({ publishing, content, shareMessage, isLocal, onDeleted }: Props) {
  const { saved, busy, error, deleted, isSaved, save, remove } = publishing;
  const { user } = useAuth();
  const messageId = useId();
  const { messageDraft, setMessageDraft } = publishing;
  const body = messageDraft?.text ?? shareMessage;
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const upToDate = isSaved(content);
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  async function confirmDelete() {
    if (await remove()) {
      setConfirmingDelete(false);
      onDeleted?.();
    }
  }

  const errorMessage = error && (
    <p role="alert" className="text-sm text-danger">
      {error}
    </p>
  );

  const messageEditor = (
    <div className="grid min-w-0 gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <Label htmlFor={messageId} className="text-sm">
          WhatsApp message
        </Label>
        <Button
          type="button"
          variant="link"
          size="sm"
          disabled={!messageDraft}
          onClick={() => setMessageDraft(undefined)}
        >
          Restore default
        </Button>
      </div>
      <Textarea
        id={messageId}
        aria-describedby={messageId + "-hint"}
        className="resize-y text-base leading-relaxed sm:text-sm"
        rows={shareMessage.length > 200 ? 11 : 4}
        value={body}
        onChange={(event) => {
          const text = event.currentTarget.value;
          setMessageDraft(text === shareMessage ? undefined : { text, source: shareMessage });
        }}
      />
      <p id={messageId + "-hint"} className="text-xs text-muted-foreground">
        {body.trim()
          ? "The guest link is added automatically."
          : "Only the guest link will be shared."}
      </p>
      {messageDraft && messageDraft.source !== shareMessage && (
        <p role="status" className="rounded-sm bg-surface-subtle p-2 text-sm">
          Invitation details changed. Check your message or restore the updated default.
        </p>
      )}
    </div>
  );

  if (!saved || !upToDate) {
    return (
      <div className="grid gap-3">
        <p>
          {saved
            ? "You changed the invitation. Save to show the changes to guests on the same link."
            : deleted
              ? "The invitation was deleted. Its link no longer opens."
              : "Create a link for your guests. You can still change the details after sharing."}
        </p>
        {messageEditor}
        <Button type="button" fullWidth disabled={busy !== null} onClick={() => save(content)}>
          {busy === "saving" ? "Saving…" : saved ? "Save changes" : "Create guest link"}
        </Button>
        {errorMessage}
      </div>
    );
  }

  const guestUrl = origin + routes.guestInvitation(saved.linkToken);
  const message = body.includes(guestUrl)
    ? body
    : [body.trimEnd(), guestUrl].filter(Boolean).join("\n\n");
  const manageUrl = origin + routes.manageInvitation(saved.eventId, saved.manageToken);
  const inAccount = user && (
    <p>
      It’s also in{" "}
      <Link href={routes.dashboard} className="font-medium text-foreground underline">
        your dashboard
      </Link>
      {user.type === "REGISTERED"
        ? ", so you can edit it from any device where you sign in."
        : " in this browser."}
    </p>
  );

  return (
    <div className="grid gap-4">
      <p className="flex items-center gap-2 text-success">
        <Check aria-hidden className="size-4 shrink-0" /> Saved. Guests see this version.
      </p>
      {isLocal && (
        <p className="rounded-sm bg-surface-subtle px-3 py-2">
          This link opens on this computer only. Share from the hosted site to reach guests.
        </p>
      )}
      {messageEditor}
      <Button
        onClick={() => track("Started WhatsApp Share", { source: "publish" })}
        href={"https://wa.me/?text=" + encodeURIComponent(message)}
        prefetch={false}
        target="_blank"
        rel="noreferrer"
        fullWidth
      >
        <MessageCircle aria-hidden /> Share on WhatsApp
      </Button>
      <CopyField label="Guest link" value={guestUrl} />
      <Button
        href={routes.manageRsvps(saved.eventId, saved.manageToken)}
        target="_blank"
        rel="noreferrer"
        prefetch={false}
        variant="outline"
      >
        <UsersRound aria-hidden /> View RSVP dashboard
      </Button>
      {/* Opened from the account, there is no key to show: the account is the way back in. */}
      {saved.manageToken ? (
        <div className="grid gap-2 rounded-md border border-border p-3">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <KeyRound aria-hidden className="size-4 shrink-0" /> Your private edit link
          </p>
          <p>
            Save it somewhere safe and don’t send it to guests. Anyone with it can change or delete
            this invitation.
          </p>
          <CopyField label="Edit link" value={manageUrl} />
          {inAccount}
        </div>
      ) : (
        <div className="grid gap-2 rounded-md border border-border p-3">{inAccount}</div>
      )}
      {confirmingDelete ? (
        <div
          className="grid gap-2 rounded-md border border-danger/40 p-3"
          role="group"
          aria-label="Delete invitation"
        >
          <p>
            Delete this invitation? Guests won’t be able to open the link. This can’t be undone.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busy !== null}
              onClick={confirmDelete}
            >
              {busy === "deleting" ? "Deleting…" : "Delete invitation"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmingDelete(false)}
            >
              Keep it
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="link"
          className="justify-self-start text-danger"
          onClick={() => setConfirmingDelete(true)}
        >
          <Trash2 aria-hidden /> Delete invitation
        </Button>
      )}
      {errorMessage}
    </div>
  );
}

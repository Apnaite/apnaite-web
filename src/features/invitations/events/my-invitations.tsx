"use client";

import { track } from "@/lib/analytics";
import { Check, Copy, ExternalLink, PenLine, UsersRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Badge, Button, Heading, Text } from "@/components/ui";
import { routes } from "@/config/routes";

import { findDesign, previewImage } from "./designs";
import type { MyInvitation } from "./types";

const roleLabels: Record<MyInvitation["role"], string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  GUEST_MANAGER: "Guest manager",
  VIEWER: "Viewer",
};

/** "2027-02-21" → "21 Feb 2027". Dates are calendar days, so they are read as UTC. */
function formatDay(day: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(day + "T00:00:00Z"));
}

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      track("Copied Guest Link", { source: "dashboard" });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy the guest link", url);
    }
  }

  return (
    <Button type="button" size="sm" variant="ghost" onClick={copy}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? "Copied" : "Copy guest link"}
    </Button>
  );
}

/** One published invitation in the dashboard: its edit page and guest link. */
export function InvitationRow({ invitation }: { invitation: MyInvitation }) {
  const entry = invitation.templateSlug ? findDesign(invitation.templateSlug) : null;
  const canEdit = invitation.role === "OWNER" || invitation.role === "EDITOR";
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const guestUrl = invitation.linkToken
    ? origin + routes.guestInvitation(invitation.linkToken)
    : null;

  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-4 rounded-lg border border-border bg-surface p-3 sm:grid-cols-[6rem_1fr] sm:p-4">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-surface-subtle">
        {entry && (
          <Image src={previewImage(entry)} alt="" fill sizes="96px" className="object-cover" />
        )}
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Heading as="h3" size="sm" className="min-w-0 truncate text-primary">
            {invitation.title}
          </Heading>
          {invitation.role !== "OWNER" && (
            <Badge size="sm" variant="outline">
              {roleLabels[invitation.role]}
            </Badge>
          )}
        </div>
        <Text size="sm" tone="muted">
          {[
            entry?.design.title ?? "Design unavailable",
            invitation.date ? formatDay(invitation.date) : "No date yet",
          ].join(" · ")}
        </Text>
        <div className="flex flex-wrap gap-2 pt-1">
          {canEdit && (
            <Button href={routes.manageInvitation(invitation.id)} size="sm">
              <PenLine aria-hidden /> Edit and manage guests
            </Button>
          )}
          {canEdit && (
            <Button href={routes.manageRsvps(invitation.id)} variant="outline" size="sm">
              <UsersRound aria-hidden /> View RSVPs
            </Button>
          )}
          {guestUrl && (
            <>
              <Button
                href={routes.guestInvitation(invitation.linkToken!)}
                prefetch={false}
                target="_blank"
                rel="noreferrer"
                size="sm"
                variant="outline"
              >
                <ExternalLink aria-hidden /> Open
              </Button>
              <CopyLinkButton url={guestUrl} />
            </>
          )}
        </div>
      </div>
    </li>
  );
}

/** A boxed message with its action: empty, signed-out and failed states. */
export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid justify-items-start gap-4 rounded-lg border border-border bg-surface p-6">
      <Heading as="h2" size="sm" className="text-primary">
        {title}
      </Heading>
      {children}
    </div>
  );
}

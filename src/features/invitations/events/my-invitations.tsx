"use client";

import { Check, Copy, ExternalLink, PenLine } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Badge, Button, Heading, Text } from "@/components/ui";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/auth-provider";
import { signInEnabled } from "@/config/features";
import { signInHref } from "@/features/auth/return-to";

import { InvitationApiError, myInvitations } from "./api";
import { findDesign, previewImage } from "./designs";
import type { MyInvitation } from "./types";

type State =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; invitations: MyInvitation[] };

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

function InvitationRow({ invitation }: { invitation: MyInvitation }) {
  const entry = invitation.templateId ? findDesign(invitation.templateId) : null;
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
          <Heading as="h2" size="sm" className="min-w-0 truncate text-primary">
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

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid justify-items-start gap-4 rounded-lg border border-border bg-surface p-6">
      <Heading as="h2" size="sm" className="text-primary">
        {title}
      </Heading>
      {children}
    </div>
  );
}

/** The signed-in host's invitations, each with its edit page and guest link. */
export function MyInvitations() {
  const { status } = useAuth();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status !== "signed-in") return;
    let active = true;
    myInvitations().then(
      (invitations) => active && setState({ status: "ready", invitations }),
      (error: unknown) =>
        active &&
        setState({
          status: "failed",
          message:
            error instanceof InvitationApiError && error.status !== 404
              ? error.message
              : "Your invitations couldn’t be loaded. Please try again.",
        }),
    );
    return () => {
      active = false;
    };
  }, [status, attempt]);

  const keyHint = (
    <Text size="sm" tone="muted">
      Made one without signing in? Open it with the private edit link you saved when you created it.
    </Text>
  );

  if (status === "loading" || (status === "signed-in" && state.status === "loading")) {
    return (
      <p role="status" className="text-muted-foreground">
        Loading your invitations…
      </p>
    );
  }

  if (status !== "signed-in" && !signInEnabled) {
    return (
      <Panel title="Open your invitation with its edit link">
        <Text>
          Use the private edit link you saved when you created the invitation. Accounts are coming
          soon.
        </Text>
        <Button href={routes.invitations} shape="pill">
          Browse designs
        </Button>
      </Panel>
    );
  }

  if (status !== "signed-in") {
    return (
      <Panel title="Sign in to see your invitations">
        <Text>Invitations you create while signed in are kept here, ready to edit.</Text>
        {keyHint}
        <Button href={signInHref(routes.myInvitations)} shape="pill">
          Sign in
        </Button>
      </Panel>
    );
  }

  if (state.status === "failed") {
    return (
      <Panel title="Something went wrong">
        <Text role="alert">{state.message}</Text>
        <Button
          type="button"
          variant="outline"
          shape="pill"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          Try again
        </Button>
      </Panel>
    );
  }

  if (state.status === "ready" && state.invitations.length === 0) {
    return (
      <Panel title="No invitations yet">
        <Text>Pick a design and create a guest link. It will appear here.</Text>
        {keyHint}
        <Button href={routes.invitations} shape="pill">
          Browse designs
        </Button>
      </Panel>
    );
  }

  return (
    <div className="grid gap-4">
      <ul className="grid gap-3">
        {state.status === "ready" &&
          state.invitations.map((invitation) => (
            <InvitationRow key={invitation.id} invitation={invitation} />
          ))}
      </ul>
      {keyHint}
    </div>
  );
}

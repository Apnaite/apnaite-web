"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Button, Heading, Text } from "@/components/ui";
import { routes } from "@/config/routes";

import { BloomEditor } from "../bloom/editor";
import { CardEditor } from "../two-page/editor";
import { eventToBloom, eventToCard } from "./adapters";
import { getEvent, InvitationApiError } from "./api";
import { findDesign } from "./designs";
import { GuestsPanel } from "./guests-panel";
import type { ManagedEvent } from "./types";

type State =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; event: ManagedEvent }
  | { status: "deleted" };

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

/** The manage token from #key=…; it stays in the browser and never reaches a server log. */
function readKey() {
  return new URLSearchParams(window.location.hash.slice(1)).get("key") ?? "";
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main
      id="main"
      className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-6 py-16 text-center"
    >
      <Heading as="h1" size="lg" className="text-primary">
        {title}
      </Heading>
      {children}
    </main>
  );
}

type Tab = "invitation" | "guests";

const tabs: { id: Tab; label: string }[] = [
  { id: "invitation", label: "Invitation" },
  { id: "guests", label: "Guests & links" },
];

/** Switches between the editor and the guest list. The editor stays mounted, keeping unsaved edits. */
function TabBar({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav
      aria-label="Manage invitation"
      className="sticky top-0 z-40 flex justify-center gap-1 border-b border-border bg-surface/95 px-4 py-2 backdrop-blur"
    >
      {tabs.map(({ id, label }) => (
        <Button
          key={id}
          type="button"
          size="sm"
          shape="pill"
          variant={tab === id ? "primary" : "ghost"}
          aria-current={tab === id ? "page" : undefined}
          onClick={() => onChange(id)}
        >
          {label}
        </Button>
      ))}
    </nav>
  );
}

export function ManageInvitation({ eventId }: { eventId: string }) {
  const key = useSyncExternalStore(subscribe, readKey, () => null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [tab, setTab] = useState<Tab>("invitation");

  useEffect(() => {
    if (!key) return;
    let active = true;
    getEvent(eventId, key).then(
      (event) => active && setState({ status: "ready", event }),
      (error: unknown) =>
        active &&
        setState({
          status: "failed",
          message:
            error instanceof InvitationApiError
              ? error.message
              : "The invitation couldn’t be opened. Please try again.",
        }),
    );
    return () => {
      active = false;
    };
  }, [eventId, key]);

  if (key === "") {
    return (
      <Message title="This edit link is incomplete">
        <Text className="text-muted-foreground">
          Copy the whole edit link you saved when you created the invitation, including the part
          after #key=.
        </Text>
      </Message>
    );
  }
  if (key === null || state.status === "loading") {
    return (
      <Message title="Opening your invitation…">
        <span className="sr-only" role="status">
          Loading
        </span>
      </Message>
    );
  }
  if (state.status === "failed") {
    return (
      <Message title="This invitation can’t be edited">
        <Text className="text-muted-foreground">{state.message}</Text>
      </Message>
    );
  }
  if (state.status === "deleted") {
    return (
      <Message title="Invitation deleted">
        <Text className="text-muted-foreground">
          Its guest link no longer opens. You can make a new invitation any time.
        </Text>
        <Button href={routes.invitations} className="justify-self-center">
          Browse designs
        </Button>
      </Message>
    );
  }

  const { event } = state;
  const entry = findDesign(event.templateId);
  const published = {
    eventId: event.id,
    manageToken: key,
    linkToken: event.linkToken ?? "",
    revision: event.revision,
  };
  const onDeleted = () => setState({ status: "deleted" });
  const editor = renderEditor();
  if (!editor) {
    return (
      <Message title="This invitation can’t be edited here yet">
        <Text className="text-muted-foreground">
          Its design isn’t available in this version of the editor.
        </Text>
      </Message>
    );
  }

  return (
    <>
      <TabBar tab={tab} onChange={setTab} />
      <div hidden={tab !== "invitation"}>{editor}</div>
      {tab === "guests" && <GuestsPanel eventId={event.id} manageToken={key} title={event.title} />}
    </>
  );

  function renderEditor() {
    if (entry?.kind === "animated") {
      const invitation = eventToBloom(event, entry.sample);
      if (invitation) {
        return (
          <BloomEditor
            design={entry.design}
            sample={entry.sample}
            previewInstruction={entry.previewInstruction}
            existing={{ published, invitation }}
            onDeleted={onDeleted}
          />
        );
      }
    } else if (entry?.kind === "card") {
      const details = eventToCard(event);
      const functionId = event.functions[0]?.id;
      if (details && functionId) {
        return (
          <CardEditor
            design={entry.design}
            existing={{ published, details, functionId }}
            onDeleted={onDeleted}
          />
        );
      }
    }
    return null;
  }
}

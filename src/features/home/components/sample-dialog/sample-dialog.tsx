"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { LogoMark } from "@/components/brand/logo";
import { Button, Dialog, Field, Heading, Input, Select, Text } from "@/components/ui";
import { invitationPaperClass } from "@/features/invitations/components/invitation-art";
import {
  getInvitationTemplate,
  invitationTemplates,
  type InvitationTemplateId,
} from "@/features/invitations/templates";
import { cn } from "@/lib/utils";

import { SampleRsvpForm } from "./sample-rsvp-form";

export type SampleMode = "rsvp" | "plan" | "create-invitation";
type OpenOptions = { mode?: SampleMode; template?: InvitationTemplateId };

const SampleDialogContext = createContext<((options?: OpenOptions) => void) | null>(null);

/** Opens the sample dialog from any button below the provider. */
export function useOpenSample() {
  const open = useContext(SampleDialogContext);
  if (!open) throw new Error("useOpenSample must be used inside <SampleDialogProvider>.");
  return open;
}

type DialogState = {
  open: boolean;
  mode: SampleMode;
  template: InvitationTemplateId;
  /** Name typed in "Plan an event"; replaces the sample title. */
  eventName?: string;
  /** Changes on every open so the forms start fresh. */
  session: number;
};

/**
 * Hosts the "try it" dialog for the landing page:
 *  - rsvp mode: a sample invitation the visitor can reply to, showing the host's new headcount.
 *  - plan mode: type an event name and occasion, then see it on a sample invitation.
 */
export function SampleDialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DialogState>({
    open: false,
    mode: "rsvp",
    template: "wedding",
    session: 0,
  });

  const open = useCallback((options: OpenOptions = {}) => {
    setState((s) => ({
      open: true,
      mode: options.mode ?? "rsvp",
      template: options.template ?? "wedding",
      eventName: undefined,
      session: s.session + 1,
    }));
  }, []);

  const showPreview = (template: InvitationTemplateId, eventName: string) =>
    setState((s) => ({ ...s, mode: "rsvp", template, eventName, session: s.session + 1 }));

  const isPlanning = state.mode !== "rsvp";
  const titleId = isPlanning ? "plan-dialog-title" : "sample-title";

  return (
    <SampleDialogContext.Provider value={open}>
      {children}
      <Dialog
        open={state.open}
        onOpenChange={(isOpen) => setState((s) => ({ ...s, open: isOpen }))}
        closeLabel="Close preview"
        aria-labelledby={titleId}
      >
        {isPlanning ? (
          <PlanForm
            key={state.session}
            title={state.mode === "create-invitation" ? "Create your invitation" : "Plan an event"}
            onSubmit={showPreview}
          />
        ) : (
          <SamplePreview
            key={state.session}
            template={state.template}
            eventName={state.eventName}
          />
        )}
      </Dialog>
    </SampleDialogContext.Provider>
  );
}

/* ------------------------------------------------------------- Plan mode */

function PlanForm({
  title,
  onSubmit,
}: {
  title: string;
  onSubmit: (template: InvitationTemplateId, name: string) => void;
}) {
  const [error, setError] = useState<string>();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("eventName") ?? "").trim();
    if (!name) return setError("Enter an event name.");
    onSubmit(data.get("occasion") as InvitationTemplateId, name);
  };

  return (
    <div className="flex flex-col gap-3 px-6 pt-14 pb-6">
      <Heading as="h2" id="plan-dialog-title" size="lg">
        {title}
      </Heading>
      <Text tone="muted">See how your event name looks on a private invitation.</Text>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 pt-2">
        <Field label="Event name" error={error}>
          <Input
            name="eventName"
            maxLength={56}
            placeholder="Ananya & Rohan"
            autoFocus
            onChange={() => setError(undefined)}
          />
        </Field>
        <Field label="Occasion">
          <Select name="occasion" defaultValue="wedding">
            {invitationTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.occasion}
              </option>
            ))}
          </Select>
        </Field>
        <Button type="submit" variant="accent" shape="pill" className="self-start">
          Preview my invitation
        </Button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------ RSVP mode */

function SamplePreview({
  template: templateId,
  eventName,
}: {
  template: InvitationTemplateId;
  eventName?: string;
}) {
  const template = getInvitationTemplate(templateId);
  const { functions } = template.sample;

  const summary = {
    category: template.sample.category,
    title: eventName ?? template.sample.title,
    date: eventName ? "Date and venue to be decided" : template.sample.date,
  };

  return (
    <>
      <article
        className={cn(
          "m-3.5 grid justify-items-center gap-2 rounded-[11px] border px-9 pt-10 pb-8 text-center [overflow-wrap:anywhere]",
          invitationPaperClass(template.id),
        )}
      >
        <LogoMark className="size-7 text-primary" />
        <p className="text-[0.8125rem] font-extrabold tracking-[0.1em] uppercase">
          {summary.category}
        </p>
        <Heading as="h2" id="sample-title" size="lg">
          {summary.title}
        </Heading>
        <p>{summary.date}</p>
      </article>

      <SampleRsvpForm functions={functions} />
    </>
  );
}

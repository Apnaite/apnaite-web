"use client";

import { track } from "@/lib/analytics";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { Button, Field, Heading, Input, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";
import { DraftNote } from "@/features/dashboard/draft-note";
import { RecordDesignView } from "@/features/dashboard/record-view";
import { useDraft } from "@/features/dashboard/use-draft";
import { cn } from "@/lib/utils";

import {
  keepFieldInView,
  SheetBar,
  sheetStyles,
  useSheetAboveKeyboard,
} from "../components/editor-sheet";
import { readMusic, type MusicChoice } from "../components/music";
import { useTemplateMusic } from "../components/music-context";
import { MusicPicker } from "../components/music-picker";
import { weddingMessage } from "../bloom/wedding-message";
import { cardToEvent } from "../events/adapters";
import { newId } from "../events/ids";
import { PublishPanel } from "../events/publish-panel";
import { usePublishing, type Published } from "../events/use-publishing";
import { createInvitationUrl } from "../share-link";
import type { CardDesign } from "./content";
import { CardCover } from "./cover";
import {
  fieldLimits,
  isCardDate,
  isCardTime,
  normalizeWhatsApp,
  validateCardDetails,
  type CardDetails,
} from "./details";
import { CardDetailSheet, CardSheets } from "./sheets";

const emptyDraft: CardDetails = {
  title: "",
  date: "",
  time: "",
  venue: "",
  address: "",
  note: "",
  whatsapp: "",
};

/**
 * The form follows the card's two pages: it asks only for what is on the page the live preview
 * is showing. On a wide screen the preview is beside the form. On a phone it fills the screen
 * and the form is a sheet over its lower half.
 */
type Step = "cover" | "inside";
type FieldName = Exclude<keyof CardDetails, "music">;
type InputError = { field?: FieldName; message: string };

const steps: { id: Step; label: string; hint: string }[] = [
  { id: "cover", label: "Cover", hint: "The front of the card: the name or title, and the date." },
  { id: "inside", label: "Inside", hint: "The second page: the time, the place and how to reply." },
];

const fieldStep: Record<FieldName, Step> = {
  title: "cover",
  date: "cover",
  time: "inside",
  venue: "inside",
  address: "inside",
  note: "inside",
  whatsapp: "inside",
};

/** The first thing still missing or wrong on one page of the card. */
function stepError(step: Step, draft: CardDetails): InputError | null {
  if (step === "cover") {
    if (!draft.title.trim()) return { field: "title", message: "Enter a name or event title." };
    if (!isCardDate(draft.date)) return { field: "date", message: "Choose the event date." };
    return null;
  }
  if (!isCardTime(draft.time)) return { field: "time", message: "Choose the start time." };
  if (!draft.venue.trim()) return { field: "venue", message: "Enter the venue." };
  if (!draft.address.trim()) return { field: "address", message: "Enter the address." };
  if (normalizeWhatsApp(draft.whatsapp) === null) {
    return { field: "whatsapp", message: "Enter a WhatsApp number with its country code." };
  }
  return null;
}

/**
 * What the live preview shows while the host is still typing: their details, with the sample's
 * in every required place they haven't filled yet. The note and number show only once typed.
 */
function previewDetails(draft: CardDetails, sample: CardDetails): CardDetails {
  const venue = draft.venue.trim();
  return {
    title: draft.title.trim() || sample.title,
    date: isCardDate(draft.date) ? draft.date : sample.date,
    time: isCardTime(draft.time) ? draft.time : sample.time,
    venue: venue || sample.venue,
    address: draft.address.trim() || (venue ? "Venue address" : sample.address),
    note: draft.note.trim(),
    whatsapp: normalizeWhatsApp(draft.whatsapp) ?? "",
    music: draft.music,
  };
}

/** Drafts are saved unchecked. Limit text fields and accept only known music choices. */
function readDraft(details: unknown): CardDetails | null {
  if (!details || typeof details !== "object" || Array.isArray(details)) return null;
  const saved = details as Record<string, unknown>;
  const text = (field: FieldName) => {
    const value = saved[field];
    return typeof value === "string" ? value.slice(0, 200) : "";
  };
  return {
    title: text("title"),
    date: text("date"),
    time: text("time"),
    venue: text("venue"),
    address: text("address"),
    note: text("note"),
    whatsapp: text("whatsapp"),
    music: readMusic(saved.music),
  };
}

type Review = { details: CardDetails; url: string; isLocal: boolean };

export function CardEditor({
  templateId,
  design,
  existing,
  onDeleted,
}: {
  templateId: string;
  design: CardDesign;
  /** A saved invitation opened from its edit link. */
  existing?: { published: Published; details: CardDetails; functionId: string };
  onDeleted?: () => void;
}) {
  const { recommended, resolve } = useTemplateMusic(design.id);
  const [draft, setDraft] = useState<CardDetails>(
    existing?.details ?? { ...emptyDraft, music: recommended },
  );
  // The card's one function keeps this id from the first save, so guest access stays attached.
  const [functionId] = useState(() => existing?.functionId ?? newId());
  const publishing = usePublishing(
    templateId,
    existing && {
      published: existing.published,
      content: cardToEvent(existing.details, design, functionId),
    },
  );
  const [review, setReview] = useState<Review | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<InputError>();
  // Until the invitation has its guest link, a signed-in host's details are kept as a draft.
  const draftStore = useDraft({
    templateId,
    enabled: !existing && !publishing.saved,
    value: draft,
    title: draft.title.trim(),
    read: readDraft,
    onRestore: (saved) => setDraft({ ...saved, music: resolve(saved.music) }),
  });
  const [step, setStep] = useState<Step>("cover");
  const [sheetOpen, setSheetOpen] = useState(true);
  const form = useRef<HTMLFormElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<FieldName>(undefined);
  const stepIndex = steps.findIndex(({ id }) => id === step);
  const lastStep = stepIndex === steps.length - 1;
  const preview = previewDetails(draft, design.sample);

  useSheetAboveKeyboard();

  const reviewing = review !== null;
  useEffect(() => {
    if (reviewing) reviewHeading.current?.focus();
  }, [reviewing]);

  // After a step change, once the field is on screen.
  useEffect(() => {
    if (!pendingFocus.current) return;
    const input = form.current?.elements.namedItem(pendingFocus.current);
    pendingFocus.current = undefined;
    if (input instanceof HTMLElement) {
      const disclosure = input.closest("details");
      if (disclosure) disclosure.open = true;
      input.focus();
    }
  });

  function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.currentTarget;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setError(undefined);
  }

  function reveal(problem: InputError) {
    setError(problem);
    setSheetOpen(true);
    if (!problem.field) return;
    pendingFocus.current = problem.field;
    setStep(fieldStep[problem.field]);
  }

  function nextStep() {
    const problem = stepError(step, draft);
    if (problem) reveal(problem);
    else setStep(steps[stepIndex + 1].id);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    for (const { id } of steps) {
      const problem = stepError(id, draft);
      if (problem) return reveal(problem);
    }
    const details = validateCardDetails(draft);
    if (!details) {
      setError({
        message: "Enter an invitation title, a valid date and time, and a venue and address.",
      });
      return;
    }

    await prepareReview(details);
  }

  function changeMusic(music?: MusicChoice) {
    if (review) return prepareReview({ ...review.details, music });
    setDraft((previous) => ({ ...previous, music }));
  }

  async function prepareReview(details: CardDetails) {
    setPending(true);
    setError(undefined);
    try {
      const { origin, hostname } = window.location;
      const url = await createInvitationUrl(origin, design.guest, details, validateCardDetails);
      const isLocal = /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])$/.test(hostname);
      // Keep the draft and the separate guest preview in sync after a review edit.
      if (review) setDraft((previous) => ({ ...previous, music: details.music }));
      if (!review)
        track("Previewed Invitation", {
          source: "editor",
          template_id: templateId,
          template_slug: design.id,
        });
      setReview({ details, url, isLocal });
    } catch {
      setError({ message: "The invitation link couldn’t be created. Please try again." });
    } finally {
      setPending(false);
    }
  }

  function startOver() {
    publishing.setMessageDraft(undefined);
    const fresh = { ...emptyDraft, music: recommended };
    void draftStore.discard(fresh);
    setDraft(fresh);
    setError(undefined);
    setStep("cover");
  }

  function edit() {
    setError(undefined);
    setReview(null);
    setStep("cover");
    requestAnimationFrame(() => document.getElementById("card-title-input")?.focus());
  }

  const fieldError = (field: FieldName) => (error?.field === field ? error.message : undefined);
  /** For what belongs to the other page, which is hidden. */
  const off = (shownIn: Step) => step !== shownIn && "hidden";

  return (
    <main
      id="main"
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[78rem] flex-col gap-7 px-4 py-6 sm:px-8 sm:py-10",
        // While editing on a wide screen the live preview starts at the top, beside the heading,
        // and holds its place: only the form side scrolls. The bottom padding moves under the form.
        !review &&
          "min-[860px]:grid min-[860px]:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] min-[860px]:grid-rows-[auto_1fr] min-[860px]:content-start min-[860px]:items-start min-[860px]:gap-x-6 min-[860px]:pb-0 lg:gap-x-10",
        !review && sheetStyles.root,
      )}
    >
      {!existing && <RecordDesignView slug={design.id} design={templateId} />}
      <header className={cn(!review && sheetStyles.top)}>
        <Button href={routes.twoPageInvitations} variant="link" className="min-h-10">
          <ArrowLeft aria-hidden /> All designs
        </Button>
        <Heading as="h1" size="lg" className="mt-2 text-primary">
          {design.title}
        </Heading>
      </header>
      {review ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] xl:gap-7">
          <section aria-labelledby="card-guest-preview" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
              <h2
                id="card-guest-preview"
                ref={reviewHeading}
                tabIndex={-1}
                className="font-serif text-2xl tracking-tight"
              >
                Guest preview
              </h2>
              <Button
                href={review.url}
                inert={pending}
                aria-disabled={pending}
                prefetch={false}
                variant="link"
                target="_blank"
                rel="noreferrer"
                className="min-h-10"
              >
                Open preview <ArrowUpRight aria-hidden />
              </Button>
            </div>
            <div className="mb-4 grid gap-2">
              <MusicPicker
                design={design.id}
                choice={review.details.music}
                onChange={changeMusic}
                disabled={pending || publishing.busy !== null}
                review
              />
              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error.message}
                </p>
              )}
            </div>
            <CardSheets design={design} details={review.details} isEditorPreview />
          </section>
          <section
            aria-labelledby="card-share-title"
            className="grid min-w-0 gap-3 rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5 lg:sticky lg:top-5"
          >
            <h2 id="card-share-title" className="font-serif text-2xl tracking-tight">
              Share your invitation
            </h2>
            <div className="text-sm leading-relaxed text-muted-foreground" inert={pending}>
              <PublishPanel
                publishing={publishing}
                content={cardToEvent(review.details, design, functionId)}
                shareMessage={
                  design.occasion === "Wedding"
                    ? weddingMessage(review.details)
                    : "You’re invited!\n" + review.details.title
                }
                isLocal={review.isLocal}
                onDeleted={onDeleted}
              />
            </div>
            <Button
              onClick={edit}
              disabled={pending}
              variant="link"
              className="min-h-10 justify-self-start"
            >
              <ArrowLeft aria-hidden /> Edit details
            </Button>
          </section>
        </div>
      ) : (
        <div className="grid items-start gap-6 min-[860px]:contents">
          <form
            ref={form}
            onSubmit={submit}
            onFocus={keepFieldInView}
            noValidate
            data-open={sheetOpen}
            className={cn(
              "grid min-w-0 gap-4 rounded-xl border border-border bg-surface p-4 shadow-card min-[860px]:col-start-1 min-[860px]:mb-10 sm:p-6",
              sheetStyles.sheet,
            )}
          >
            <SheetBar
              label={steps[stepIndex].label}
              count={stepIndex + 1 + " of " + steps.length}
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              onPrevious={stepIndex > 0 ? () => setStep(steps[stepIndex - 1].id) : undefined}
              onNext={lastStep ? undefined : () => setStep(steps[stepIndex + 1].id)}
            />
            <div className={sheetStyles.fields}>
              <fieldset disabled={pending} className="grid min-w-0 gap-4">
                <legend className="mb-4 font-serif text-2xl tracking-tight max-[859px]:sr-only">
                  Your event details
                </legend>
                <nav aria-label="Pages of the card" className="hidden gap-3 min-[860px]:grid">
                  <ol className="flex flex-wrap gap-2">
                    {steps.map(({ id, label }, index) => (
                      <li key={id}>
                        <Button
                          size="sm"
                          shape="pill"
                          variant={id === step ? "primary" : "outline"}
                          aria-current={id === step ? "step" : undefined}
                          onClick={() => setStep(id)}
                        >
                          {index + 1}. {label}
                        </Button>
                      </li>
                    ))}
                  </ol>
                  <p className="text-sm text-muted-foreground">{steps[stepIndex].hint}</p>
                </nav>

                <Field
                  label="Name or event title"
                  error={fieldError("title")}
                  className={cn(off("cover"))}
                >
                  <Input
                    name="title"
                    id="card-title-input"
                    placeholder={design.sample.title}
                    autoComplete="off"
                    required
                    maxLength={fieldLimits.title}
                    value={draft.title}
                    onChange={change}
                    className="text-base sm:text-sm"
                  />
                </Field>
                <Field
                  label="Event date"
                  error={fieldError("date")}
                  className={cn("min-w-0", off("cover"))}
                >
                  <Input
                    name="date"
                    type="date"
                    required
                    min="0001-01-01"
                    max="9999-12-31"
                    value={draft.date}
                    onChange={change}
                    className="min-w-0 text-base sm:text-sm"
                  />
                </Field>
                <Field
                  label="Start time (IST)"
                  error={fieldError("time")}
                  className={cn("min-w-0", off("inside"))}
                >
                  <Input
                    name="time"
                    type="time"
                    required
                    value={draft.time}
                    onChange={change}
                    className="min-w-0 text-base sm:text-sm"
                  />
                </Field>
                <Field label="Venue" error={fieldError("venue")} className={cn(off("inside"))}>
                  <Input
                    name="venue"
                    placeholder={design.sample.venue}
                    required
                    maxLength={fieldLimits.venue}
                    value={draft.venue}
                    onChange={change}
                    className="text-base sm:text-sm"
                  />
                </Field>
                <Field label="Address" error={fieldError("address")} className={cn(off("inside"))}>
                  <Textarea
                    name="address"
                    placeholder={design.sample.address}
                    required
                    rows={2}
                    maxLength={fieldLimits.address}
                    value={draft.address}
                    onChange={change}
                    className="text-base sm:text-sm"
                  />
                </Field>
                <details
                  className={cn(
                    "rounded-lg border border-border bg-surface-subtle px-3",
                    off("inside"),
                  )}
                >
                  <summary className="cursor-pointer py-3 text-sm font-bold">
                    Optional note and RSVP contact
                  </summary>
                  <div className="grid gap-3 pb-3">
                    <Field label="Note for guests">
                      <Textarea
                        name="note"
                        rows={2}
                        maxLength={fieldLimits.note}
                        value={draft.note}
                        onChange={change}
                        className="text-base sm:text-sm"
                      />
                    </Field>
                    <Field
                      label="WhatsApp number for RSVPs"
                      hint="Include the country code, for example +91."
                      error={fieldError("whatsapp")}
                    >
                      <Input
                        name="whatsapp"
                        type="tel"
                        maxLength={fieldLimits.whatsapp}
                        value={draft.whatsapp}
                        onChange={change}
                        className="text-base sm:text-sm"
                      />
                    </Field>
                  </div>
                </details>
                <MusicPicker design={design.id} choice={draft.music} onChange={changeMusic} />
                {error && !error.field && (
                  <p role="alert" className="text-sm text-danger">
                    {error.message}
                  </p>
                )}
              </fieldset>
              <DraftNote
                status={draftStore.status}
                hasDraft={draftStore.hasDraft}
                onStartOver={startOver}
                className="mt-4"
              />
            </div>
            <div className={cn("flex flex-wrap gap-2.5", sheetStyles.actions)}>
              {stepIndex > 0 && (
                <Button
                  variant="outline"
                  disabled={pending}
                  className="hidden min-[860px]:inline-flex"
                  onClick={() => setStep(steps[stepIndex - 1].id)}
                >
                  <ArrowLeft aria-hidden /> Back
                </Button>
              )}
              {!lastStep && (
                <Button onClick={nextStep}>
                  Next: {steps[stepIndex + 1].label} <ArrowRight aria-hidden />
                </Button>
              )}
              <Button type="submit" disabled={pending} className={cn(!lastStep && "hidden")}>
                {pending ? "Preparing preview…" : "Preview invitation"} <ArrowUpRight aria-hidden />
              </Button>
            </div>
          </form>
          <aside
            aria-labelledby="card-preview-title"
            className={cn(
              // Sized to the window, so the whole card is in view when the editor opens.
              "mx-auto grid w-full max-w-[27rem] min-w-0 gap-3 min-[860px]:sticky min-[860px]:top-[calc(var(--editor-top,0px)+2.5rem)] min-[860px]:col-start-2 min-[860px]:row-span-2 min-[860px]:row-start-1 min-[860px]:max-w-[max(15rem,min(27rem,(100svh-var(--editor-top,0px)-9.5rem)*0.8))]",
              sheetStyles.stage,
              sheetStyles.cardStage,
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 max-[859px]:hidden">
              <h2 id="card-preview-title" className="font-serif text-2xl tracking-tight">
                Live preview
              </h2>
              {/* Turning the page here shows that page's fields in the form. */}
              <div role="group" aria-label="Page shown" className="flex gap-1">
                {steps.map(({ id, label }) => (
                  <Button
                    key={id}
                    size="sm"
                    shape="pill"
                    variant={id === step ? "primary" : "ghost"}
                    aria-pressed={id === step}
                    onClick={() => setStep(id)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
            <div className={cn(off("cover"))}>
              <CardCover design={design} details={preview} titleAs="p" />
            </div>
            <div className={cn(off("inside"))}>
              <CardDetailSheet design={design} details={preview} headingAs="p" />
            </div>
            <p className="text-center text-xs text-muted-foreground max-[859px]:hidden">
              Sample details show until you add yours.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

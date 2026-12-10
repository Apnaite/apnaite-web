"use client";

import { ArrowLeft, ArrowUpRight, Link2, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { Button, Field, Heading, Input, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";

import { createInvitationUrl } from "../share-link";
import type { CardDesign } from "./content";
import { CardCover } from "./cover";
import { fieldLimits, normalizeWhatsApp, validateCardDetails, type CardDetails } from "./details";
import { CardSheets } from "./sheets";

const emptyDraft: CardDetails = {
  title: "",
  date: "",
  time: "",
  venue: "",
  address: "",
  note: "",
  whatsapp: "",
};

type Review = { details: CardDetails; url: string; isLocal: boolean };

export function CardEditor({ design }: { design: CardDesign }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [review, setReview] = useState<Review | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ field?: "whatsapp"; message: string }>();
  const [status, setStatus] = useState("");
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (review) reviewHeading.current?.focus();
  }, [review]);

  function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.currentTarget;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setError(undefined);
  }

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (normalizeWhatsApp(draft.whatsapp) === null) {
      setError({ field: "whatsapp", message: "Enter a WhatsApp number with its country code." });
      const input = event.currentTarget.elements.namedItem("whatsapp");
      if (input instanceof HTMLInputElement) {
        const disclosure = input.closest("details");
        if (disclosure) disclosure.open = true;
        input.focus();
      }
      return;
    }
    const details = validateCardDetails(draft);
    if (!details) {
      setError({
        message: "Enter an invitation title, a valid date and time, and a venue and address.",
      });
      return;
    }

    setPending(true);
    try {
      const { origin, hostname } = window.location;
      const url = await createInvitationUrl(origin, design.guest, details, validateCardDetails);
      const isLocal = /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])$/.test(hostname);
      setStatus("");
      setReview({ details, url, isLocal });
    } catch {
      setError({ message: "The invitation link couldn’t be created. Please try again." });
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    if (!review) return;
    try {
      await navigator.clipboard.writeText(review.url);
      setStatus("Invitation link copied.");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setStatus("The link is selected. Copy it from the field.");
    }
  }

  function edit() {
    setStatus("");
    setReview(null);
    requestAnimationFrame(() => document.getElementById("card-title-input")?.focus());
  }

  const cover = {
    title: draft.title.trim() || design.sample.title,
    date: draft.date || design.sample.date,
  };

  return (
    <main
      id="main"
      className="mx-auto flex min-h-dvh w-full max-w-[78rem] flex-col gap-7 px-4 py-6 sm:px-8 sm:py-10"
    >
      <header>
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
                prefetch={false}
                variant="link"
                target="_blank"
                rel="noreferrer"
                className="min-h-10"
              >
                Open preview <ArrowUpRight aria-hidden />
              </Button>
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
            <p className="text-sm leading-relaxed text-muted-foreground">
              {review.isLocal
                ? "This link opens on this computer. Use the hosted site to share it with guests."
                : "Anyone with the link can open the two-page invitation."}
            </p>
            <Button
              href={
                "https://wa.me/?text=" +
                encodeURIComponent("You’re invited!\n" + review.details.title + "\n" + review.url)
              }
              prefetch={false}
              target="_blank"
              rel="noreferrer"
              fullWidth
            >
              <MessageCircle aria-hidden /> Share on WhatsApp
            </Button>
            <Field label="Invitation link">
              <Input
                ref={linkInput}
                value={review.url}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
              />
            </Field>
            <Button onClick={copyLink} variant="outline" fullWidth>
              <Link2 aria-hidden /> Copy link
            </Button>
            <Button onClick={edit} variant="link" className="min-h-10 justify-self-start">
              <ArrowLeft aria-hidden /> Edit details
            </Button>
            <p role="status" className="text-sm text-success">
              {status}
            </p>
          </section>
        </div>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
          <form
            onSubmit={preview}
            className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-card sm:p-6"
          >
            <fieldset disabled={pending} className="grid min-w-0 gap-4">
              <legend className="mb-4 font-serif text-2xl tracking-tight">
                Your event details
              </legend>
              <Field label="Name or event title">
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
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Event date" className="min-w-0">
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
                <Field label="Start time (IST)" className="min-w-0">
                  <Input
                    name="time"
                    type="time"
                    required
                    value={draft.time}
                    onChange={change}
                    className="min-w-0 text-base sm:text-sm"
                  />
                </Field>
              </div>
              <Field label="Venue">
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
              <Field label="Address">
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
              <details className="rounded-lg border border-border bg-surface-subtle px-3">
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
                    error={error?.field === "whatsapp" ? error.message : undefined}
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
              {error && !error.field && (
                <p role="alert" className="text-sm text-danger">
                  {error.message}
                </p>
              )}
              <Button type="submit" disabled={pending} className="justify-self-start">
                {pending ? "Preparing preview…" : "Preview invitation"} <ArrowUpRight aria-hidden />
              </Button>
            </fieldset>
          </form>
          <aside
            aria-labelledby="cover-preview-title"
            className="mx-auto grid w-full max-w-[27rem] min-w-0 gap-3"
          >
            <h2 id="cover-preview-title" className="font-serif text-2xl tracking-tight">
              Cover preview
            </h2>
            <CardCover design={design} details={cover} titleAs="p" />
          </aside>
        </div>
      )}
    </main>
  );
}

"use client";

import { useRef, useState, type FormEvent } from "react";

import { Button, Field, Input, Textarea } from "@/components/ui";

import {
  bloomDesign,
  bloomSample,
  encodeBloomInvitation,
  validateBloomInvitation,
  type BloomInvitation,
} from "./content";
import styles from "./editor.module.css";

type EventDetails = BloomInvitation["events"][number];

function isShareableUrl(value: string, mapsOnly = false) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
    if (!mapsOnly) return true;
    return (
      url.hostname === "maps.app.goo.gl" ||
      url.hostname === "maps.google.com" ||
      (["google.com", "www.google.com", "goo.gl"].includes(url.hostname) &&
        /^\/maps(?:\/|$)/.test(url.pathname))
    );
  } catch {
    return false;
  }
}

function previewDate(date: string) {
  if (!date) return "Wedding date";
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? "Wedding date"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(parsed);
}

export function BloomEditor({
  design = bloomDesign,
  sample = bloomSample,
}: { design?: { title: string; guest: string }; sample?: BloomInvitation } = {}) {
  const [draft, setDraft] = useState<BloomInvitation>(() => ({
    ...sample,
    names: [...sample.names],
    events: sample.events.map((event) => ({ ...event })),
  }));
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState<{ field: string; message: string }>();
  const [status, setStatus] = useState("");
  const linkRef = useRef<HTMLInputElement>(null);
  const shareHeadingRef = useRef<HTMLHeadingElement>(null);

  function amend<K extends keyof BloomInvitation>(key: K, value: BloomInvitation[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function changeName(index: 0 | 1, value: string) {
    setDraft((current) => {
      const names: BloomInvitation["names"] = [...current.names];
      names[index] = value;
      return { ...current, names };
    });
  }

  function changeEvent(index: number, key: keyof EventDetails, value: string) {
    setDraft((current) => ({
      ...current,
      events: current.events.map((event, eventIndex) =>
        eventIndex === index ? { ...event, [key]: value } : event,
      ),
    }));
  }

  function clearShare() {
    setShareUrl("");
    setStatus("");
    setError(undefined);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    function invalid(field: string, message: string) {
      setError({ field, message });
      const input = form.elements.namedItem(field);
      if (input instanceof HTMLElement) input.focus();
    }

    const names: BloomInvitation["names"] = [draft.names[0].trim(), draft.names[1].trim()];
    const venue = draft.venue.trim();
    const address = draft.address.trim();
    const mapUrl = draft.mapUrl.trim();
    const galleryUrl = draft.galleryUrl?.trim() ?? "";
    const phone = draft.hostPhone.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!names[0]) return invalid("first-name", "Enter a name.");
    if (!names[1]) return invalid("second-name", "Enter a name.");
    if (!venue) return invalid("venue", "Enter a venue name.");
    if (!address) return invalid("address", "Enter the venue address.");
    if (mapUrl && !isShareableUrl(mapUrl, true)) {
      return invalid("map-url", "Use an HTTPS link copied from Google Maps.");
    }
    if (galleryUrl && !isShareableUrl(galleryUrl)) {
      return invalid("gallery-url", "Use an HTTPS link to the photo album.");
    }
    if (phone && (!/^\+?[\d ()-]+$/.test(phone) || !/^[1-9]\d{7,14}$/.test(phoneDigits))) {
      return invalid("host-phone", "Enter a WhatsApp number with its country code.");
    }

    const events = draft.events.map((item) => ({
      ...item,
      title: item.title.trim(),
      description: item.description.trim(),
      outfit: item.outfit?.trim() ?? "",
    }));
    const untitled = events.findIndex((item) => !item.title);
    if (untitled !== -1) return invalid(`event-${untitled}-title`, "Enter a function name.");

    const details = validateBloomInvitation({
      ...draft,
      names,
      venue,
      address,
      mapUrl,
      galleryUrl,
      hostPhone: phoneDigits,
      events,
    });
    if (!details) {
      setError({ field: "form", message: "Check the dates, links and details, then try again." });
      return;
    }

    try {
      const encoded = encodeBloomInvitation(details);
      setShareUrl(`${window.location.origin}${design.guest}#details=${encoded}`);
      setError(undefined);
      setStatus("Invitation link ready.");
      shareHeadingRef.current?.focus();
    } catch {
      setError({ field: "form", message: "The link could not be created. Try again." });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus("Invitation link copied.");
    } catch {
      const field = linkRef.current;
      field?.focus();
      field?.select();
      setStatus("The link is selected. Copy it from the field.");
    }
  }

  const getError = (field: string) => (error?.field === field ? error.message : undefined);
  const family = draft.family;
  const previewNames = [
    draft.names[0].trim() || "First name",
    draft.names[1].trim() || "Second name",
  ];
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `You’re invited to celebrate the wedding of ${previewNames.join(" & ")}.\n${shareUrl}`,
  )}`;

  return (
    <section className={styles.editor} aria-labelledby="bloom-editor-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <p className={styles.label}>Customise your invitation</p>
          <h1 id="bloom-editor-title">{design.title}</h1>
          <p>Enter your wedding details, then open the invitation your guests will receive.</p>
        </header>

        <div className={styles.columns}>
          <form className={styles.form} onSubmit={submit} onChange={clearShare}>
            <fieldset className={styles.panel}>
              <legend>Wedding details</legend>
              <div className={styles.twoColumns}>
                <Field label="First name" error={getError("first-name")}>
                  <Input
                    name="first-name"
                    autoComplete="off"
                    required
                    maxLength={45}
                    value={draft.names[0]}
                    onChange={(event) => changeName(0, event.currentTarget.value)}
                  />
                </Field>
                <Field label="Second name" error={getError("second-name")}>
                  <Input
                    name="second-name"
                    autoComplete="off"
                    required
                    maxLength={45}
                    value={draft.names[1]}
                    onChange={(event) => changeName(1, event.currentTarget.value)}
                  />
                </Field>
              </div>
              <Field label="Wedding date">
                <Input
                  name="wedding-date"
                  type="date"
                  className={styles.date}
                  required
                  value={draft.weddingDate}
                  onChange={(event) => amend("weddingDate", event.currentTarget.value)}
                />
              </Field>
            </fieldset>

            <fieldset className={styles.panel}>
              <legend>Venue and contact</legend>
              <Field label="Venue name" error={getError("venue")}>
                <Input
                  name="venue"
                  required
                  maxLength={100}
                  value={draft.venue}
                  onChange={(event) => amend("venue", event.currentTarget.value)}
                />
              </Field>
              <Field label="Venue address" error={getError("address")}>
                <Textarea
                  name="address"
                  required
                  rows={2}
                  maxLength={180}
                  value={draft.address}
                  onChange={(event) => amend("address", event.currentTarget.value)}
                />
              </Field>
              <Field
                label="Google Maps link (optional)"
                hint="Paste the sharing link from Google Maps."
                error={getError("map-url")}
              >
                <Input
                  name="map-url"
                  type="url"
                  placeholder="https://maps.app.goo.gl/…"
                  maxLength={256}
                  value={draft.mapUrl}
                  onChange={(event) => amend("mapUrl", event.currentTarget.value)}
                />
              </Field>
              <Field
                label="Host WhatsApp number (optional)"
                hint="Include the country code. Guests with the link can use this number to reach you."
                error={getError("host-phone")}
              >
                <Input
                  name="host-phone"
                  type="tel"
                  placeholder="+91"
                  maxLength={28}
                  value={draft.hostPhone}
                  onChange={(event) => amend("hostPhone", event.currentTarget.value)}
                />
              </Field>
            </fieldset>

            <fieldset className={styles.panel}>
              <legend>Schedule</legend>
              <div className={styles.events}>
                {draft.events.map((item, index) => (
                  <fieldset className={styles.event} key={index}>
                    <legend>Function {index + 1}</legend>
                    <Field label="Function name" error={getError(`event-${index}-title`)}>
                      <Input
                        name={`event-${index}-title`}
                        required
                        maxLength={64}
                        value={item.title}
                        onChange={(event) => changeEvent(index, "title", event.currentTarget.value)}
                      />
                    </Field>
                    <div className={styles.twoColumns}>
                      <Field label="Date">
                        <Input
                          name={`event-${index}-date`}
                          type="date"
                          className={styles.date}
                          required
                          value={item.date}
                          onChange={(event) =>
                            changeEvent(index, "date", event.currentTarget.value)
                          }
                        />
                      </Field>
                      <Field label="Time">
                        <Input
                          name={`event-${index}-time`}
                          type="time"
                          className={styles.date}
                          required
                          value={item.time}
                          onChange={(event) =>
                            changeEvent(index, "time", event.currentTarget.value)
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Dress code (optional)">
                      <Input
                        name={`event-${index}-outfit`}
                        maxLength={80}
                        value={item.outfit ?? ""}
                        onChange={(event) =>
                          changeEvent(index, "outfit", event.currentTarget.value)
                        }
                      />
                    </Field>
                    {item.location !== undefined && (
                      <Field label="Function location (optional)">
                        <Input
                          name={`event-${index}-location`}
                          maxLength={100}
                          value={item.location}
                          onChange={(event) =>
                            changeEvent(index, "location", event.currentTarget.value)
                          }
                        />
                      </Field>
                    )}
                    {item.subSchedule !== undefined && (
                      <Field label="Additional timings (optional)" hint="Use | between timings.">
                        <Input
                          name={`event-${index}-extra-timings`}
                          maxLength={140}
                          value={item.subSchedule}
                          onChange={(event) =>
                            changeEvent(index, "subSchedule", event.currentTarget.value)
                          }
                        />
                      </Field>
                    )}
                    <Field label="Note for guests (optional)">
                      <Textarea
                        name={`event-${index}-description`}
                        rows={2}
                        maxLength={140}
                        value={item.description}
                        onChange={(event) =>
                          changeEvent(index, "description", event.currentTarget.value)
                        }
                      />
                    </Field>
                  </fieldset>
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.panel}>
              <legend>Photo album</legend>
              <Field
                label="Album link (optional)"
                hint="Use a link that your guests can open."
                error={getError("gallery-url")}
              >
                <Input
                  name="gallery-url"
                  type="url"
                  placeholder="https://"
                  maxLength={256}
                  value={draft.galleryUrl ?? ""}
                  onChange={(event) => amend("galleryUrl", event.currentTarget.value)}
                />
              </Field>
            </fieldset>

            {family && (
              <fieldset className={styles.panel}>
                <legend>Family invitation and blessings</legend>
                <Field label="Invited by (optional)">
                  <Input
                    name="family-hosts"
                    maxLength={120}
                    value={family.hosts}
                    onChange={(event) =>
                      amend("family", {
                        ...family,
                        hosts: event.currentTarget.value,
                      })
                    }
                  />
                </Field>
                {family.fullNames?.map((value, index) => (
                  <Field key={index} label={`Formal name ${index + 1} (optional)`}>
                    <Input
                      name={`family-formal-name-${index + 1}`}
                      maxLength={85}
                      value={value}
                      onChange={(event) => {
                        const fullNames: [string, string] = [...(family.fullNames ?? draft.names)];
                        fullNames[index] = event.currentTarget.value;
                        amend("family", { ...family, fullNames });
                      }}
                    />
                  </Field>
                ))}
                {family.blessings.map((value, index) => (
                  <Field key={index} label={`Blessing name ${index + 1} (optional)`}>
                    <Input
                      name={`family-blessing-${index + 1}`}
                      maxLength={85}
                      value={value}
                      onChange={(event) => {
                        const blessings: [string, string] = [...family.blessings];
                        blessings[index] = event.currentTarget.value;
                        amend("family", { ...family, blessings });
                      }}
                    />
                  </Field>
                ))}
              </fieldset>
            )}

            <div className={styles.submit}>
              <Button type="submit" size="lg">
                Create invitation link
              </Button>
            </div>
            {getError("form") ? (
              <p className={styles.formError} role="alert">
                {getError("form")}
              </p>
            ) : null}
          </form>

          <aside className={styles.sidebar} aria-label="Invitation summary and sharing">
            <div className={styles.preview}>
              <p className={styles.label}>Invitation summary</p>
              <p className={styles.names}>
                {previewNames[0]} <em>&amp;</em> {previewNames[1]}
              </p>
              <div className={styles.rule} aria-hidden />
              <p>{previewDate(draft.weddingDate)}</p>
              <p>{draft.venue.trim() || "Wedding venue"}</p>
            </div>
            <div className={styles.sharing}>
              <h2 tabIndex={-1} ref={shareHeadingRef}>
                Share your invitation
              </h2>
              <p>
                The link includes your wedding details. Share it with the guests you want to invite.
              </p>
              {shareUrl ? (
                <>
                  <Field label="Invitation link">
                    <Input ref={linkRef} value={shareUrl} readOnly />
                  </Field>
                  <div className={styles.actions}>
                    <Button type="button" onClick={copyLink}>
                      Copy invitation link
                    </Button>
                    <Button href={shareUrl} variant="outline" target="_blank" rel="noreferrer">
                      Open guest preview
                    </Button>
                    <Button href={whatsappUrl} variant="outline" target="_blank" rel="noreferrer">
                      Share on WhatsApp
                    </Button>
                  </div>
                </>
              ) : (
                <Button href={design.guest} variant="outline" target="_blank" rel="noreferrer">
                  View sample invitation
                </Button>
              )}
              <p className={styles.status} role="status">
                {status}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

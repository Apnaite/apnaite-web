"use client";

import { ArrowLeft, ArrowUpRight, Eye, Link2, MessageCircle, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button, Field, Input, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";

import { createInvitationUrl } from "../share-link";
import { bloomDesign, bloomSample, validateBloomInvitation, type BloomInvitation } from "./content";
import styles from "./editor.module.css";

type DraftEvent = BloomInvitation["events"][number] & { key: number };
type Draft = Omit<BloomInvitation, "events"> & { events: DraftEvent[] };
type Review = { url: string; whatsappUrl: string; isLocal: boolean };
type InputError = { field: string; message: string };

const maxEvents = 6;
const pair = [0, 1] as const;

function newFunction(key: number, date: string, title = ""): DraftEvent {
  return { key, title, date, time: "", description: "", outfit: "", location: "", subSchedule: "" };
}

function emptyDraft(sample: BloomInvitation): Draft {
  return {
    names: ["", ""],
    weddingDate: "",
    venue: "",
    address: "",
    mapUrl: "",
    hostPhone: "",
    galleryUrl: "",
    family: sample.family
      ? {
          hosts: "",
          blessings: ["", ""],
          ...(sample.family.fullNames ? { fullNames: ["", ""] } : {}),
        }
      : undefined,
    events: [newFunction(0, "", "Wedding ceremony")],
  };
}

function isShareableUrl(value: string, mapsOnly = false) {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.href.length > 256
    ) {
      return false;
    }
    return (
      !mapsOnly ||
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
  if (!date) return "";
  const parsed = new Date(date + "T12:00:00Z");
  return Number.isNaN(parsed.valueOf())
    ? ""
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" }).format(parsed);
}

export function BloomEditor({
  design = bloomDesign,
  sample = bloomSample,
  previewInstruction = "Tap or scroll inside to open the invitation.",
}: {
  design?: { id: string; title: string; guest: string };
  sample?: BloomInvitation;
  previewInstruction?: string;
} = {}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(sample));
  const [review, setReview] = useState<Review | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<InputError>();
  const [status, setStatus] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const editorTitle = useRef<HTMLHeadingElement>(null);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const nextEventKey = useRef(1);
  const revision = useRef(0);
  const preparingLink = useRef(false);

  useEffect(() => {
    if (review) reviewTitle.current?.focus();
  }, [review]);

  function amend<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function changeName(index: 0 | 1, value: string) {
    setDraft((current) => {
      const names: Draft["names"] = [...current.names];
      names[index] = value;
      return { ...current, names };
    });
  }

  function changeDate(date: string) {
    setDraft((current) => ({
      ...current,
      weddingDate: date,
      events: current.events.map((item) =>
        item.date === current.weddingDate || !item.date ? { ...item, date } : item,
      ),
    }));
  }

  function changeEvent(key: number, field: Exclude<keyof DraftEvent, "key">, value: string) {
    setDraft((current) => ({
      ...current,
      events: current.events.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    }));
  }

  function markEdited() {
    revision.current += 1;
    setError(undefined);
  }

  function focusField(name: string) {
    const input = formRef.current?.elements.namedItem(name);
    if (input instanceof HTMLElement) {
      const details = input.closest("details");
      if (details) details.open = true;
      input.focus();
    }
  }

  function addFunction() {
    if (draft.events.length >= maxEvents) return;
    const key = nextEventKey.current++;
    markEdited();
    amend("events", [...draft.events, newFunction(key, draft.weddingDate)]);
    requestAnimationFrame(() => focusField("function-" + key + "-title"));
  }

  function removeFunction(key: number) {
    if (draft.events.length <= 1) return;
    const index = draft.events.findIndex((item) => item.key === key);
    const events = draft.events.filter((item) => item.key !== key);
    markEdited();
    amend("events", events);
    const next = events[Math.min(index, events.length - 1)];
    requestAnimationFrame(() => focusField("function-" + next.key + "-title"));
  }

  function changeFamilyPair(field: "blessings" | "fullNames", index: 0 | 1, value: string) {
    setDraft((current) => {
      if (!current.family) return current;
      const names: [string, string] = [...(current.family[field] ?? ["", ""])];
      names[index] = value;
      return { ...current, family: { ...current.family, [field]: names } };
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preparingLink.current) return;

    function invalid(field: string, message: string) {
      setError({ field, message });
      focusField(field);
    }

    const names: BloomInvitation["names"] = [draft.names[0].trim(), draft.names[1].trim()];
    const venue = draft.venue.trim();
    const address = draft.address.trim();
    const mapUrl = draft.mapUrl.trim();
    const galleryUrl = draft.galleryUrl?.trim() ?? "";
    const phone = draft.hostPhone.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!names[0]) return invalid("first-name", "Enter the first name.");
    if (!names[1]) return invalid("second-name", "Enter the second name.");
    if (!venue) return invalid("venue", "Enter a venue name.");
    if (!address) return invalid("address", "Enter the venue address.");
    if (mapUrl && !isShareableUrl(mapUrl, true)) {
      return invalid("map-url", "Use an HTTPS link copied from Google Maps.");
    }
    if (galleryUrl && !isShareableUrl(galleryUrl)) {
      return invalid("gallery-url", "Use an HTTPS link to your photo album.");
    }
    if (phone && (!/^\+?[\d ()-]+$/.test(phone) || !/^[1-9]\d{7,14}$/.test(phoneDigits))) {
      return invalid("host-phone", "Enter a WhatsApp number with its country code.");
    }
    const untitled = draft.events.find((item) => !item.title.trim());
    if (untitled) return invalid("function-" + untitled.key + "-title", "Enter a function name.");

    const details = validateBloomInvitation({
      ...draft,
      names,
      venue,
      address,
      mapUrl,
      galleryUrl,
      hostPhone: phoneDigits,
    });
    if (!details) {
      setError({ field: "form", message: "Check the dates, links and wedding details." });
      return;
    }

    const submitted = revision.current;
    preparingLink.current = true;
    setPreparing(true);
    setError(undefined);
    try {
      const { origin, hostname } = window.location;
      const url = await createInvitationUrl(origin, design.guest, details, validateBloomInvitation);
      if (revision.current !== submitted) return;
      const text = "You’re invited to the wedding of " + details.names.join(" & ") + "!\n" + url;
      setStatus("");
      setReview({
        url,
        whatsappUrl: "https://wa.me/?text=" + encodeURIComponent(text),
        isLocal: /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])$/.test(hostname),
      });
    } catch {
      if (revision.current === submitted) {
        setError({ field: "form", message: "The invitation link couldn’t be created. Try again." });
      }
    } finally {
      preparingLink.current = false;
      setPreparing(false);
    }
  }

  function editDetails() {
    setReview(null);
    setStatus("");
    editorTitle.current?.focus();
  }

  async function copyLink() {
    if (!review) return;
    try {
      await navigator.clipboard.writeText(review.url);
      setStatus("Invitation link copied.");
    } catch {
      linkRef.current?.focus();
      linkRef.current?.select();
      setStatus("The link is selected. Copy it from the field.");
    }
  }

  const getError = (field: string) => (error?.field === field ? error.message : undefined);
  const previewNames = draft.names.map((name) => name.trim());

  return (
    <main className={styles.editor} aria-labelledby="invitation-editor-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <Button href={routes.invitations} variant="link">
            <ArrowLeft aria-hidden /> All designs
          </Button>
          <h1 tabIndex={-1} ref={editorTitle} id="invitation-editor-title">
            {design.title}
          </h1>
          <ol className={styles.steps} aria-label="Invitation setup">
            <li aria-current={review ? undefined : "step"}>Your details</li>
            <li aria-current={review ? "step" : undefined}>Preview and share</li>
          </ol>
        </header>

        {review ? (
          <div className={styles.columns}>
            <section className={styles.review} aria-labelledby="guest-preview-title">
              <div className={styles.reviewHeader}>
                <div>
                  <h2 id="guest-preview-title" tabIndex={-1} ref={reviewTitle}>
                    Guest preview
                  </h2>
                  <p>{previewInstruction}</p>
                </div>
                <Button
                  href={review.url}
                  prefetch={false}
                  variant="outline"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open full preview <ArrowUpRight aria-hidden />
                </Button>
              </div>
              <iframe
                title={design.title + " guest preview"}
                src={review.url}
                className={styles.guestFrame}
                referrerPolicy="no-referrer"
              />
            </section>

            <aside className={styles.sidebar} aria-label="Share your invitation">
              <section className={styles.sharing}>
                <h2>Share your invitation</h2>
                <p>Anyone with this link can open your invitation.</p>
                {review.isLocal && (
                  <p className={styles.localNote}>
                    This is a local preview link. Share from the hosted site to reach guests.
                  </p>
                )}
                <Button
                  href={review.whatsappUrl}
                  prefetch={false}
                  target="_blank"
                  rel="noreferrer"
                  fullWidth
                >
                  <MessageCircle aria-hidden /> Share on WhatsApp
                </Button>
                <Field label="Guest invitation link">
                  <Input
                    ref={linkRef}
                    value={review.url}
                    onFocus={(event) => event.currentTarget.select()}
                    readOnly
                  />
                </Field>
                <Button type="button" variant="outline" fullWidth onClick={copyLink}>
                  <Link2 aria-hidden /> Copy invitation link
                </Button>
                <Button type="button" variant="link" onClick={editDetails}>
                  <ArrowLeft aria-hidden /> Edit details
                </Button>
                <p className={styles.status} role="status">
                  {status}
                </p>
              </section>
            </aside>
          </div>
        ) : (
          <div className={styles.columns}>
            <form ref={formRef} className={styles.form} onSubmit={submit} onInput={markEdited}>
              <fieldset className={styles.panel}>
                <legend>Wedding details</legend>
                <div className={styles.twoColumns}>
                  {pair.map((index) => {
                    const field = index === 0 ? "first-name" : "second-name";
                    return (
                      <Field
                        key={field}
                        label={index === 0 ? "First name" : "Second name"}
                        error={getError(field)}
                      >
                        <Input
                          name={field}
                          autoComplete="off"
                          required
                          maxLength={45}
                          value={draft.names[index]}
                          onChange={(event) => changeName(index, event.currentTarget.value)}
                        />
                      </Field>
                    );
                  })}
                </div>
                <Field label="Wedding date">
                  <Input
                    name="wedding-date"
                    type="date"
                    className={styles.date}
                    required
                    max="9999-12-31"
                    value={draft.weddingDate}
                    onInput={(event) => changeDate(event.currentTarget.value)}
                  />
                </Field>
              </fieldset>

              <fieldset className={styles.panel}>
                <legend>Venue</legend>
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
              </fieldset>

              <fieldset className={styles.panel}>
                <legend>Celebration schedule</legend>
                {draft.events.map((item, index) => {
                  const field = "function-" + item.key;
                  return (
                    <fieldset className={styles.event} key={item.key}>
                      <legend>Function {index + 1}</legend>
                      <Field label="Function name" error={getError(field + "-title")}>
                        <Input
                          name={field + "-title"}
                          required
                          maxLength={64}
                          value={item.title}
                          onChange={(event) =>
                            changeEvent(item.key, "title", event.currentTarget.value)
                          }
                        />
                      </Field>
                      <div className={styles.twoColumns}>
                        <Field label="Function date">
                          <Input
                            name={field + "-date"}
                            type="date"
                            className={styles.date}
                            required
                            max="9999-12-31"
                            value={item.date}
                            onInput={(event) =>
                              changeEvent(item.key, "date", event.currentTarget.value)
                            }
                          />
                        </Field>
                        <Field label="Start time">
                          <Input
                            name={field + "-time"}
                            type="time"
                            className={styles.date}
                            required
                            value={item.time}
                            onInput={(event) =>
                              changeEvent(item.key, "time", event.currentTarget.value)
                            }
                          />
                        </Field>
                      </div>
                      <details className={styles.disclosure}>
                        <summary>Optional function details</summary>
                        <div className={styles.disclosureFields}>
                          <div className={styles.twoColumns}>
                            <Field label="Dress code">
                              <Input
                                name={field + "-outfit"}
                                maxLength={80}
                                value={item.outfit}
                                onChange={(event) =>
                                  changeEvent(item.key, "outfit", event.currentTarget.value)
                                }
                              />
                            </Field>
                            <Field label="Function location">
                              <Input
                                name={field + "-location"}
                                maxLength={100}
                                value={item.location}
                                onChange={(event) =>
                                  changeEvent(item.key, "location", event.currentTarget.value)
                                }
                              />
                            </Field>
                          </div>
                          {design.id === "rambagh-palace" && (
                            <Field label="Additional timings" hint="Separate each timing with a |.">
                              <Input
                                name={field + "-timings"}
                                maxLength={140}
                                value={item.subSchedule}
                                onChange={(event) =>
                                  changeEvent(item.key, "subSchedule", event.currentTarget.value)
                                }
                              />
                            </Field>
                          )}
                          <Field label="Note for guests">
                            <Textarea
                              name={field + "-description"}
                              rows={2}
                              maxLength={140}
                              value={item.description}
                              onChange={(event) =>
                                changeEvent(item.key, "description", event.currentTarget.value)
                              }
                            />
                          </Field>
                        </div>
                      </details>
                      {draft.events.length > 1 && (
                        <Button
                          variant="link"
                          className={styles.remove}
                          aria-label={"Remove function " + (index + 1)}
                          onClick={() => removeFunction(item.key)}
                        >
                          <Trash2 aria-hidden /> Remove function
                        </Button>
                      )}
                    </fieldset>
                  );
                })}
                <Button
                  className={styles.add}
                  variant="outline"
                  disabled={draft.events.length >= maxEvents}
                  onClick={addFunction}
                >
                  <Plus aria-hidden /> Add a function
                </Button>
                {draft.events.length === maxEvents && (
                  <p className={styles.hint}>This invitation can show up to six functions.</p>
                )}
              </fieldset>

              <details className={styles.optionalPanel}>
                <summary>Directions, contact and photos</summary>
                <div className={styles.disclosureFields}>
                  <Field label="Google Maps link" error={getError("map-url")}>
                    <Input
                      name="map-url"
                      inputMode="url"
                      placeholder="https://maps.app.goo.gl/…"
                      maxLength={256}
                      value={draft.mapUrl}
                      onChange={(event) => amend("mapUrl", event.currentTarget.value)}
                    />
                  </Field>
                  <Field
                    label="Host WhatsApp number"
                    hint="Include the country code so guests can reach you."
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
                  <Field label="Photo album link" error={getError("gallery-url")}>
                    <Input
                      name="gallery-url"
                      inputMode="url"
                      placeholder="https://"
                      maxLength={256}
                      value={draft.galleryUrl ?? ""}
                      onChange={(event) => amend("galleryUrl", event.currentTarget.value)}
                    />
                  </Field>
                </div>
              </details>

              {draft.family && (
                <details className={styles.optionalPanel}>
                  <summary>Family invitation and blessings</summary>
                  <div className={styles.disclosureFields}>
                    <Field label="Invited by">
                      <Input
                        name="family-hosts"
                        maxLength={120}
                        value={draft.family.hosts}
                        onChange={(event) => {
                          const hosts = event.currentTarget.value;
                          setDraft((current) =>
                            current.family
                              ? { ...current, family: { ...current.family, hosts } }
                              : current,
                          );
                        }}
                      />
                    </Field>
                    {draft.family.fullNames && (
                      <div className={styles.twoColumns}>
                        {pair.map((index) => (
                          <Field key={index} label={"Formal name " + (index + 1)}>
                            <Input
                              name={"family-formal-name-" + (index + 1)}
                              maxLength={85}
                              value={draft.family?.fullNames?.[index] ?? ""}
                              onChange={(event) =>
                                changeFamilyPair("fullNames", index, event.currentTarget.value)
                              }
                            />
                          </Field>
                        ))}
                      </div>
                    )}
                    <div className={styles.twoColumns}>
                      {pair.map((index) => (
                        <Field key={index} label={"Blessing name " + (index + 1)}>
                          <Input
                            name={"family-blessing-" + (index + 1)}
                            maxLength={85}
                            value={draft.family?.blessings[index] ?? ""}
                            onChange={(event) =>
                              changeFamilyPair("blessings", index, event.currentTarget.value)
                            }
                          />
                        </Field>
                      ))}
                    </div>
                  </div>
                </details>
              )}

              <div className={styles.submit}>
                <Button type="submit" size="lg" disabled={preparing}>
                  <Eye aria-hidden /> {preparing ? "Preparing preview…" : "Preview invitation"}
                </Button>
              </div>
              {getError("form") && (
                <p className={styles.formError} role="alert">
                  {getError("form")}
                </p>
              )}
            </form>

            <aside className={styles.sidebar} aria-label="Selected invitation design">
              <div className={styles.designCard}>
                <Image
                  src={"/images/invitation-previews/" + design.id + ".webp"}
                  alt=""
                  width={460}
                  height={818}
                  className={styles.sampleArt}
                />
                <div>
                  <p className={styles.label}>Selected design</p>
                  <h2>{design.title}</h2>
                  {previewNames.some(Boolean) && <p>{previewNames.filter(Boolean).join(" & ")}</p>}
                  {draft.weddingDate && <p>{previewDate(draft.weddingDate)}</p>}
                  {draft.venue.trim() && <p>{draft.venue.trim()}</p>}
                </div>
                <Button
                  href={design.guest}
                  variant="outline"
                  target="_blank"
                  rel="noreferrer"
                  className={styles.sampleLink}
                >
                  View sample <ArrowUpRight aria-hidden />
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";

import { hasIllustratedJourney } from "../scenes/heritage";
import { findScene, journeyFor } from "../scenes/content";
import { track } from "@/lib/analytics";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, Plus, Trash2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";

import { Button, Field, Input, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";
import { RecordDesignView } from "@/features/dashboard/record-view";
import { useDraft } from "@/features/dashboard/use-draft";
import { cn } from "@/lib/utils";

import {
  editorPreviewQuery,
  type EditorMessage,
  type EditorSection,
  type PreviewMessage,
} from "../components/editor-preview";
import {
  keepFieldInView,
  SheetBar,
  sheetStyles,
  useSheetAboveKeyboard,
} from "../components/editor-sheet";
import { readMusic } from "../components/music";
import type { MusicChoice } from "../components/music";
import { useTemplateMusic } from "../components/music-context";
import { MusicPicker } from "../components/music-picker";
import { bloomToEvent } from "../events/adapters";
import { newId } from "../events/ids";
import { PublishPanel } from "../events/publish-panel";
import { usePublishing, type Published } from "../events/use-publishing";
import { createInvitationUrl } from "../share-link";
import { bloomDesign, bloomSample, validateBloomInvitation, type BloomInvitation } from "./content";
import { chooseSide, partnerLabels, sampleForSide, type InvitingSide } from "./family-order";
import { weddingMessage } from "./wedding-message";
import styles from "./editor.module.css";
import {
  GuidedEditor,
  FamilyChoice,
  Personalise,
  FunctionPresets,
  ReviewDetails,
  FunctionSummary,
} from "./guided-editor";
import guidedStyles from "./guided-editor.module.css";

type DraftEvent = BloomInvitation["events"][number] & { key: number; hasCustomDate?: boolean };
type Draft = Omit<BloomInvitation, "events"> & {
  events: DraftEvent[];
  invitingSide?: InvitingSide;
};

type Review = { url: string; frameUrl: string; details: BloomInvitation; isLocal: boolean };
type InputError = { field: string; message: string };

// The native indicator only covers the icon on some browsers.
function openPicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    // Browsers can restrict programmatic pickers. Keep the native input usable.
  }
}

const maxEvents = 6;
const pair = [0, 1] as const;

/**
 * The form shows one part of the invitation at a time: the part the live preview is showing.
 * On a wide screen the preview is beside the form. On a phone it fills the screen and the form
 * is a sheet over its lower half.
 */
const stepInfo: Record<EditorSection, { label: string; hint: string }> = {
  cover: { label: "Cover", hint: "What guests see first: your names, the date and the venue." },
  family: { label: "Family", hint: "Optional. Who is inviting, and the elders’ blessings." },
  functions: { label: "Celebrations", hint: "Each function with its date and start time." },
  venue: { label: "Venue", hint: "Where it happens and how guests get there." },
  extras: {
    label: "RSVP & photos",
    hint: "Choose music, add a reply number or link your photo album.",
  },
};

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isPhone(value: string) {
  return /^\+?[\d ()-]+$/.test(value) && /^[1-9]\d{7,14}$/.test(value.replace(/\D/g, ""));
}

function newFunction(key: number, date: string, title = ""): DraftEvent {
  return {
    key,
    id: newId(),
    title,
    date,
    time: "",
    description: "",
    outfit: "",
    location: "",
    subSchedule: "",
  };
}

function emptyDraft(occasion: string, music: MusicChoice): Draft {
  return {
    names: ["", ""],
    weddingDate: "",
    venue: "",
    address: "",
    mapUrl: "",
    hostPhone: "",
    galleryUrl: "",
    invitingSide: "bride",
    music,
    family: { hosts: "", blessings: ["", ""], fullNames: ["", ""] },
    events: [newFunction(0, "", `${occasion} ceremony`)],
  };
}

function draftFrom(invitation: BloomInvitation): Draft {
  return {
    ...invitation,
    galleryUrl: invitation.galleryUrl ?? "",
    events: invitation.events.map((event, key) => ({
      ...event,
      key,
      hasCustomDate: event.date !== invitation.weddingDate,
      outfit: event.outfit ?? "",
      location: event.location ?? "",
      subSchedule: event.subSchedule ?? "",
    })),
  };
}

/**
 * A draft read back from the host's account. It was saved unchecked and may be from an older
 * editor, so every field is read as text and anything else is dropped.
 */
function readDraft(details: unknown, occasion: string): Draft | null {
  if (!details || typeof details !== "object" || Array.isArray(details)) return null;
  const saved = details as Record<string, unknown>;
  const text = (value: unknown, max = 300) =>
    typeof value === "string" ? value.slice(0, max) : "";
  const textPair = (value: unknown): [string, string] =>
    Array.isArray(value) ? [text(value[0]), text(value[1])] : ["", ""];
  const record = (value: unknown) =>
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const family = record(saved.family);
  const events = (Array.isArray(saved.events) ? saved.events : [])
    .slice(0, maxEvents)
    .map(record)
    .map((item, key) => ({
      key,
      id: /^[0-9a-f-]{36}$/.test(text(item.id)) ? text(item.id) : newId(),
      title: text(item.title),
      date: text(item.date),
      hasCustomDate:
        item.hasCustomDate === true || (!!item.date && item.date !== saved.weddingDate),
      time: text(item.time),
      description: text(item.description),
      outfit: text(item.outfit),
      location: text(item.location),
      subSchedule: text(item.subSchedule),
    }));

  return {
    // Apply the default while reading so opening an older draft doesn't trigger a save.
    invitingSide: saved.invitingSide === "groom" ? "groom" : "bride",
    names: textPair(saved.names),
    weddingDate: text(saved.weddingDate),
    venue: text(saved.venue),
    address: text(saved.address),
    mapUrl: text(saved.mapUrl),
    hostPhone: text(saved.hostPhone),
    galleryUrl: text(saved.galleryUrl),
    storyNote: text(saved.storyNote, 160),
    travel: text(saved.travel, 320),
    music: readMusic(saved.music),
    family: {
      hosts: text(family.hosts),
      blessings: textPair(family.blessings),
      fullNames: textPair(family.fullNames),
    },
    events: events.length ? events : [newFunction(0, "", `${occasion} ceremony`)],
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

/** The first thing still missing or wrong in one part of the form. */
function stepError(
  step: EditorSection,
  draft: Draft,
  occasion: string,
  guided = false,
): InputError | null {
  const issue = (field: string, message: string) => ({ field, message });
  if (step === "cover") {
    const [first, second] = partnerLabels(draft.invitingSide);
    if (!draft.names[0].trim())
      return issue(
        "first-name",
        guided ? `Enter the ${first.toLowerCase()}’s name.` : "Enter the first name.",
      );
    if (!draft.names[1].trim())
      return issue(
        "second-name",
        guided ? `Enter the ${second.toLowerCase()}’s name.` : "Enter the second name.",
      );
    if (!isDate(draft.weddingDate))
      return issue("wedding-date", `Choose the ${occasion.toLowerCase()} date.`);
    if (!guided && !draft.venue.trim()) return issue("venue", "Enter a venue name.");
  }
  if (step === "functions") {
    for (const item of draft.events) {
      const field = "function-" + item.key;
      if (!item.title.trim()) return issue(field + "-title", "Enter a function name.");
      if (!isDate(item.date)) return issue(field + "-date", "Choose the date.");
      if (!isTime(item.time)) return issue(field + "-time", "Choose the start time.");
    }
  }
  if (step === "venue") {
    const mapUrl = draft.mapUrl.trim();
    if (!draft.venue.trim()) return issue("venue", "Enter a venue name.");
    if (!draft.address.trim()) return issue("address", "Enter the venue address.");
    if (mapUrl && !isShareableUrl(mapUrl, true)) {
      return issue("map-url", "Use an HTTPS link copied from Google Maps.");
    }
  }
  if (step === "extras") {
    const phone = draft.hostPhone.trim();
    const galleryUrl = draft.galleryUrl?.trim() ?? "";
    if (phone && !isPhone(phone)) {
      return issue("host-phone", "Enter a WhatsApp number with its country code.");
    }
    if (galleryUrl && !isShareableUrl(galleryUrl)) {
      return issue("gallery-url", "Use an HTTPS link to your photo album.");
    }
  }
  return null;
}

/** The part of the form a field is in. The venue name shows on the cover and with the venue. */
function stepOfField(field: string, current: EditorSection): EditorSection {
  if (field === "venue") return current === "venue" ? "venue" : "cover";
  if (field === "address" || field === "map-url") return "venue";
  if (field === "host-phone" || field === "gallery-url") return "extras";
  if (field.startsWith("function-")) return "functions";
  if (field.startsWith("family-")) return "family";
  return field === "form" ? current : "cover";
}

/**
 * What the live preview shows while the host is still typing: their details, with the sample's
 * in every required place they haven't filled yet. Optional details show only once typed.
 */
function previewInvitation(draft: Draft, sample: BloomInvitation) {
  const weddingDate = isDate(draft.weddingDate) ? draft.weddingDate : sample.weddingDate;
  const venue = draft.venue.trim();
  const mapUrl = draft.mapUrl.trim();
  const galleryUrl = draft.galleryUrl?.trim() ?? "";
  const phone = draft.hostPhone.trim();
  return validateBloomInvitation({
    names: [draft.names[0].trim() || sample.names[0], draft.names[1].trim() || sample.names[1]],
    weddingDate,
    venue: venue || sample.venue,
    address: draft.address.trim() || (venue ? "Venue address" : sample.address),
    mapUrl: isShareableUrl(mapUrl, true) ? mapUrl : "",
    galleryUrl: isShareableUrl(galleryUrl) ? galleryUrl : "",
    music: draft.music,
    hostPhone: isPhone(phone) ? phone : "",
    storyNote: draft.storyNote,
    travel: draft.travel,
    family: draft.family,
    events: draft.events.map((item, index) => ({
      ...item,
      title: item.title.trim() || sample.events[index]?.title || "Function " + (index + 1),
      date: isDate(item.date) ? item.date : weddingDate,
      time: isTime(item.time) ? item.time : (sample.events[index]?.time ?? "18:00"),
    })),
  });
}

export function BloomEditor({
  templateId,
  design = bloomDesign,
  sample = bloomSample,
  previewInstruction = "Tap or scroll inside to open the invitation.",
  existing,
  onDeleted,
}: {
  templateId: string;
  design?: { id: string; title: string; guest: string };
  sample?: BloomInvitation;
  previewInstruction?: string;
  /** A saved invitation opened from its edit link. */
  existing?: { published: Published; invitation: BloomInvitation };
  onDeleted?: () => void;
}) {
  // All animated designs share creation. Published invitations keep their edit controls.
  const guided = !existing;
  const journey = !!journeyFor(findScene(design.id)) || hasIllustratedJourney(design.id);
  const occasion = design.id === "qatra" ? "Engagement" : "Wedding";
  const { recommended, resolve, tracks } = useTemplateMusic(design.id);
  const [draft, setDraft] = useState<Draft>(() =>
    existing ? draftFrom(existing.invitation) : emptyDraft(occasion, recommended),
  );
  const invitingSide = draft.invitingSide ?? "bride";
  const publishing = usePublishing(
    templateId,
    existing && { published: existing.published, content: bloomToEvent(existing.invitation) },
  );
  const [review, setReview] = useState<Review | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<InputError>();
  // Until the invitation has its guest link, a signed-in host's details are kept as a draft.
  const draftStore = useDraft({
    templateId,
    enabled: guided && !publishing.saved,
    value: draft,
    title: draft.names
      .map((name) => name.trim())
      .filter(Boolean)
      .join(" & "),
    read: (details) => readDraft(details, occasion),
    onRestore(saved) {
      nextEventKey.current = saved.events.length;
      setDraft({ ...saved, music: resolve(saved.music) });
    },
  });
  const formRef = useRef<HTMLFormElement>(null);
  const editorTitle = useRef<HTMLHeadingElement>(null);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const nextEventKey = useRef(existing ? existing.invitation.events.length : 1);
  const revision = useRef(0);
  const preparingLink = useRef(false);
  const livePreview = useRef<HTMLIFrameElement>(null);
  const [musicSlot, setMusicSlot] = useState<HTMLSpanElement | null>(null);
  const stepNav = useRef<HTMLElement>(null);
  const pendingFocus = useRef<string>(undefined);
  const [step, setStep] = useState<EditorSection>("cover");
  const [sheetOpen, setSheetOpen] = useState(true);
  // How much of the preview shows above the sheet, as last told to the preview.
  const shown = useRef(1);
  const hasFamily = draft.family !== undefined;
  const steps = useMemo<EditorSection[]>(
    () => ["cover", ...(hasFamily ? (["family"] as const) : []), "functions", "venue", "extras"],
    [hasFamily],
  );
  const stepIndex = steps.indexOf(step);
  const lastStep = stepIndex === steps.length - 1;
  const partner = partnerLabels(draft.invitingSide);
  const orderedSample = useMemo(
    () => (guided ? sampleForSide(design.id, sample, invitingSide) : sample),
    [guided, design.id, sample, invitingSide],
  );
  const previewDetails = useMemo(
    () => previewInvitation(draft, orderedSample),
    [draft, orderedSample],
  );
  // What the preview frame is told when it loads, read from event handlers only.
  const latest = useRef({ details: previewDetails, step, steps });

  const postToPreview = useCallback((message: Omit<EditorMessage, "source">) => {
    livePreview.current?.contentWindow?.postMessage(
      { source: "apnaite-editor", ...message } satisfies EditorMessage,
      window.location.origin,
    );
  }, []);

  useSheetAboveKeyboard();

  const reviewing = !!review;
  useEffect(() => {
    if (!guided && reviewing) reviewTitle.current?.focus();
  }, [guided, reviewing]);

  // On a phone the sheet covers the lower part of the invitation. The preview is told how much
  // still shows, so the part "in view" is one the host can see.
  useEffect(() => {
    const form = formRef.current;
    const frame = livePreview.current;
    if (guided || review || !form || !frame) return;
    const measure = () => {
      const sheet = form.getBoundingClientRect();
      const box = frame.getBoundingClientRect();
      const over = box.height > 0 && sheet.left < box.right && sheet.right > box.left;
      const covered = over ? Math.max(0, box.bottom - Math.max(sheet.top, box.top)) : 0;
      const visible = over ? 1 - Math.min(covered, box.height) / box.height : 1;
      if (Math.abs(visible - shown.current) < 0.02) return;
      shown.current = visible;
      postToPreview({ visible });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(form);
    observer.observe(frame);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [guided, review, postToPreview]);

  useEffect(() => {
    latest.current = { details: previewDetails ?? latest.current.details, step, steps };
  });

  // Coalesce keystrokes before updating the guest preview.
  useEffect(() => {
    if (!previewDetails) return;
    const timer = window.setTimeout(() => postToPreview({ invitation: previewDetails }), 60);
    return () => window.clearTimeout(timer);
  }, [previewDetails, postToPreview]);

  useEffect(() => {
    function message(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== livePreview.current?.contentWindow
      ) {
        return;
      }
      const data = event.data as Partial<PreviewMessage> | null;
      if (!data || data.source !== "apnaite-preview") return;
      if (data.type === "ready") {
        postToPreview({
          invitation: latest.current.details,
          section: latest.current.step,
          visible: shown.current,
        });
      } else if (!guided && data.type === "section" && data.section) {
        // The host scrolled the preview: show the fields for the part now in view.
        if (latest.current.steps.includes(data.section)) setStep(data.section);
      }
    }
    window.addEventListener("message", message);
    return () => window.removeEventListener("message", message);
  }, [guided, postToPreview]);

  // The optional parts are folded disclosures. As the current step they are always open.
  useEffect(() => {
    if (guided) return;
    const panel = formRef.current?.querySelector<HTMLDetailsElement>(
      'details[data-step="' + step + '"]',
    );
    if (panel) panel.open = true;
  }, [guided, step, review]);

  useEffect(() => {
    if (!pendingFocus.current) return;
    focusField(pendingFocus.current);
    pendingFocus.current = undefined;
  });

  /** Shows one part of the form and brings the same part of the invitation into the preview. */
  function goTo(next: EditorSection) {
    // Guided creation combines the other editing sections on one screen. Let the
    // frame resize before it scrolls to the part matching the new screen.
    if (guided) {
      setStep(next === "cover" ? "cover" : "venue");
      requestAnimationFrame(() => postToPreview({ section: next }));
      return;
    }
    setStep(next);
    postToPreview({ section: next });
    requestAnimationFrame(() => {
      const nav = stepNav.current;
      if (nav && nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ block: "start" });
    });
  }

  function reveal(problem: InputError) {
    setError(problem);
    setSheetOpen(true);
    const target = stepOfField(problem.field, step);
    pendingFocus.current = problem.field;
    if (target !== step && (!guided || target === "cover" || step === "cover")) goTo(target);
  }

  function nextStep() {
    const problem = stepError(step, draft, occasion, guided);
    if (problem) reveal(problem);
    else goTo(guided ? "venue" : steps[stepIndex + 1]);
  }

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
      // Once edited, a function keeps its day even if the wedding later moves to that day.
      events: current.events.map((item) => (item.hasCustomDate ? item : { ...item, date })),
    }));
  }

  function changeEvent(key: number, field: keyof BloomInvitation["events"][number], value: string) {
    setDraft((current) => ({
      ...current,
      events: current.events.map((item) => {
        if (item.key !== key) return item;
        if (field === "date") return { ...item, date: value, hasCustomDate: !!value };
        return { ...item, [field]: value };
      }),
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

  function addFunction(title = "") {
    if (draft.events.length >= maxEvents) return;
    const key = nextEventKey.current++;
    markEdited();
    amend("events", [...draft.events, newFunction(key, draft.weddingDate, title)]);
    requestAnimationFrame(() => focusField("function-" + key + (title ? "-time" : "-title")));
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

    if (guided && step === "cover") return nextStep();
    const order: EditorSection[] = guided ? ["cover", "venue", "functions", "extras"] : steps;
    for (const id of order) {
      const problem = stepError(id, draft, occasion, guided);
      if (problem) return reveal(problem);
    }
    const details = validateBloomInvitation({
      ...draft,
      names: [draft.names[0].trim(), draft.names[1].trim()],
      venue: draft.venue.trim(),
      address: draft.address.trim(),
      mapUrl: draft.mapUrl.trim(),
      galleryUrl: draft.galleryUrl?.trim() ?? "",
      hostPhone: draft.hostPhone.replace(/\D/g, ""),
    });
    if (!details) {
      setError({
        field: "form",
        message: `Check the dates, links and ${occasion.toLowerCase()} details.`,
      });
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
      track("Previewed Invitation", {
        source: "editor",
        template_id: templateId,
        template_slug: design.id,
      });
      setReview({
        url,
        frameUrl: url,
        details,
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

  async function changeReviewMusic(music?: MusicChoice) {
    if (!review || preparing || publishing.busy) return;
    const details = { ...review.details, music };
    setError(undefined);
    setPreparing(true);
    try {
      const url = await createInvitationUrl(
        window.location.origin,
        design.guest,
        details,
        validateBloomInvitation,
      );
      amend("music", music);
      // Keep the embedded animation in place. Only the separate guest URL needs rebuilding.
      setReview({ ...review, details, url });
    } catch {
      setError({ field: "music", message: "Couldn't update the music. Please try again." });
    } finally {
      setPreparing(false);
    }
  }

  function editDetails() {
    setReview(null);
    editorTitle.current?.focus();
  }

  function startOver() {
    setReview(null);
    publishing.setMessageDraft(undefined);
    const fresh = emptyDraft(occasion, recommended);
    nextEventKey.current = 1;
    markEdited();
    void draftStore.discard(fresh);
    setDraft(fresh);
    goTo("cover");
  }

  const getError = (field: string) => (error?.field === field ? error.message : undefined);
  /** For fields outside the current step, which are hidden. */
  const off = (...shownIn: EditorSection[]) => !guided && !shownIn.includes(step) && styles.offStep;

  // Both layouts edit the same draft and run the same validation and publishing code.
  const music = (
    <MusicPicker
      design={design.id}
      choice={draft.music}
      onChange={(music) => amend("music", music)}
    />
  );
  const couple = (
    <fieldset className={guided ? guidedStyles.couple : cn(styles.panel, off("cover"))}>
      {!guided && <legend>{occasion} details</legend>}
      <div className={styles.twoColumns}>
        {pair.map((index) => {
          const field = index === 0 ? "first-name" : "second-name";
          return (
            <Field
              key={field}
              label={guided ? partner[index] + "’s name" : ["First name", "Second name"][index]}
              error={getError(field)}
            >
              <Input
                name={field}
                autoComplete="off"
                required
                maxLength={45}
                placeholder={orderedSample.names[index]}
                value={draft.names[index]}
                onChange={(event) => changeName(index, event.currentTarget.value)}
              />
            </Field>
          );
        })}
      </div>
      <Field label={`${occasion} date`} error={getError("wedding-date")}>
        <Input
          name="wedding-date"
          type="date"
          onClick={openPicker}
          className={styles.date}
          required
          max="9999-12-31"
          value={draft.weddingDate}
          onInput={(event) => changeDate(event.currentTarget.value)}
        />
      </Field>
      {!guided && step === "cover" && music}
    </fieldset>
  );
  const mapField = (
    <Field
      label="Google Maps link"
      hint={guided ? undefined : "Optional. Guests tap it for directions."}
      error={getError("map-url")}
      className={cn(off("venue"))}
    >
      <Input
        name="map-url"
        inputMode="url"
        placeholder="https://maps.app.goo.gl/…"
        maxLength={256}
        value={draft.mapUrl}
        onChange={(event) => amend("mapUrl", event.currentTarget.value)}
      />
    </Field>
  );
  const venue = (
    <fieldset className={guided ? guidedStyles.venue : cn(styles.panel, off("cover", "venue"))}>
      {!guided && <legend>Venue</legend>}
      <Field label="Venue name" error={getError("venue")}>
        <Input
          name="venue"
          required
          maxLength={100}
          placeholder={sample.venue}
          value={draft.venue}
          onChange={(event) => amend("venue", event.currentTarget.value)}
        />
      </Field>
      <Field label="Venue address" error={getError("address")} className={cn(off("venue"))}>
        <Textarea
          name="address"
          required
          rows={guided ? 1 : 2}
          maxLength={180}
          placeholder={sample.address}
          value={draft.address}
          onChange={(event) => amend("address", event.currentTarget.value)}
        />
      </Field>
      {guided ? (
        <details className={guidedStyles.maps}>
          <summary>
            {draft.mapUrl ? "Google Maps link" : "Add Google Maps link"} <span>Optional</span>
          </summary>
          {mapField}
        </details>
      ) : (
        mapField
      )}
    </fieldset>
  );
  const functions = (
    <fieldset className={guided ? guidedStyles.functions : cn(styles.panel, off("functions"))}>
      <legend>{guided ? "Your functions" : "Celebration schedule"}</legend>
      {draft.events.map((item, index) => {
        const field = "function-" + item.key;
        const title = (
          <Field label="Function name" error={getError(field + "-title")}>
            <Input
              name={field + "-title"}
              required
              maxLength={64}
              value={item.title}
              onChange={(event) => changeEvent(item.key, "title", event.currentTarget.value)}
            />
          </Field>
        );
        const date = (
          <Field label="Function date" error={getError(field + "-date")}>
            <Input
              name={field + "-date"}
              type="date"
              onClick={openPicker}
              className={styles.date}
              required
              max="9999-12-31"
              value={item.date}
              onInput={(event) => changeEvent(item.key, "date", event.currentTarget.value)}
            />
          </Field>
        );
        const time = (
          <Field label="Start time" error={getError(field + "-time")}>
            <Input
              name={field + "-time"}
              type="time"
              onClick={openPicker}
              className={styles.date}
              required
              value={item.time}
              onInput={(event) => changeEvent(item.key, "time", event.currentTarget.value)}
            />
          </Field>
        );
        return (
          <fieldset
            className={guided ? guidedStyles.event : styles.event}
            key={item.key}
            data-event={guided ? item.id : undefined}
          >
            <legend className={guided ? "sr-only" : undefined}>Function {index + 1}</legend>
            {guided ? (
              <FunctionSummary title={item.title} name={title} date={date} time={time} />
            ) : (
              <>
                {title}
                <div className={styles.twoColumns}>
                  {date}
                  {time}
                </div>
              </>
            )}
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
                      placeholder={guided ? draft.venue || "Main venue" : undefined}
                      name={field + "-location"}
                      maxLength={100}
                      value={item.location}
                      onChange={(event) =>
                        changeEvent(item.key, "location", event.currentTarget.value)
                      }
                    />
                  </Field>
                </div>
                {journey && (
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
      {guided ? (
        <FunctionPresets
          titles={draft.events.map((item) => item.title)}
          add={addFunction}
          max={maxEvents}
        />
      ) : (
        <Button
          className={styles.add}
          variant="outline"
          disabled={draft.events.length >= maxEvents}
          onClick={() => addFunction()}
        >
          <Plus aria-hidden /> Add a function
        </Button>
      )}
      {draft.events.length === maxEvents && (
        <p className={styles.hint}>This invitation can show up to six functions.</p>
      )}
    </fieldset>
  );
  const story = (
    <Field label="Our story">
      <Textarea
        maxLength={160}
        name="story-note"
        value={draft.storyNote ?? ""}
        onChange={(e) => amend("storyNote", e.currentTarget.value)}
      />
    </Field>
  );
  const travel = (
    <Field label="Travel and stay">
      <Textarea
        maxLength={320}
        name="travel"
        value={draft.travel ?? ""}
        onChange={(e) => amend("travel", e.currentTarget.value)}
      />
    </Field>
  );
  const rsvp = (
    <>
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
    </>
  );
  const family = draft.family && (
    <div className={styles.disclosureFields}>
      <Field label="Invited by">
        <Input
          name="family-hosts"
          maxLength={120}
          value={draft.family.hosts}
          onChange={(event) => {
            const hosts = event.currentTarget.value;
            setDraft((current) =>
              current.family ? { ...current, family: { ...current.family, hosts } } : current,
            );
          }}
        />
      </Field>
      {draft.family.fullNames && (
        <div className={styles.twoColumns}>
          {pair.map((index) => (
            <Field
              key={index}
              label={guided ? partner[index] + "’s formal name" : "Formal name " + (index + 1)}
            >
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
          <Field
            key={index}
            label={
              guided
                ? "Blessings from the " + partner[index].toLowerCase() + "’s side"
                : "Blessing name " + (index + 1)
            }
          >
            <Input
              name={"family-blessing-" + (index + 1)}
              maxLength={85}
              value={draft.family?.blessings[index] ?? ""}
              onChange={(event) => changeFamilyPair("blessings", index, event.currentTarget.value)}
            />
          </Field>
        ))}
      </div>
    </div>
  );
  const reviewContent = review && bloomToEvent(review.details);
  // Only show sharing for the saved version. Edits go back through review on the same link.
  const sharing = !!(guided && reviewContent && publishing.isSaved(reviewContent));
  const reviewMusic = review && (
    <>
      <MusicPicker
        design={design.id}
        choice={review.details.music}
        musicSlot={musicSlot}
        onChange={changeReviewMusic}
        disabled={preparing || publishing.busy !== null}
        review
      />
      {error?.field === "music" && <p role="alert">{error.message}</p>}
    </>
  );
  const publish =
    review &&
    reviewContent &&
    (preparing && !sharing ? (
      <p role="status">Updating music…</p>
    ) : (
      <PublishPanel
        compact={guided}
        publishing={publishing}
        content={reviewContent}
        shareTools={sharing ? { edit: editDetails, music: reviewMusic } : undefined}
        shareMessage={weddingMessage(review.details, occasion)}
        isLocal={review.isLocal}
        onDeleted={onDeleted}
      />
    ));

  if (guided) {
    const stage = review ? 3 : step === "cover" ? 1 : 2;
    return (
      <>
        <RecordDesignView slug={design.id} design={templateId} />
        <GuidedEditor
          design={design}
          stage={stage}
          invitingSide={invitingSide}
          draftStore={draftStore}
          startOver={startOver}
          livePreview={livePreview}
          guestPreview={review?.frameUrl}
          fullPreview={
            sharing && publishing.saved
              ? routes.guestInvitation(publishing.saved.linkToken)
              : review?.url
          }
          sharing={sharing}
          musicSlotRef={setMusicSlot}
          saved={!!publishing.saved}
        >
          {sharing ? (
            publish
          ) : review ? (
            <>
              <ReviewDetails
                details={review.details}
                edit={editDetails}
                disabled={preparing || !!publishing.busy}
              />
              {reviewMusic}
              {publish}
            </>
          ) : (
            <form
              ref={formRef}
              noValidate
              onSubmit={submit}
              onInput={markEdited}
              onFocus={(event) => {
                keepFieldInView(event);
                const el = event.target;
                if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
                const section =
                  el.name === "travel"
                    ? "venue"
                    : el.name === "story-note"
                      ? "extras"
                      : stepOfField(el.name, step);
                const target =
                  el.closest<HTMLElement>("[data-event]")?.dataset.event ??
                  (["story-note", "host-phone", "gallery-url"].includes(el.name)
                    ? el.name
                    : undefined);
                postToPreview({ section, target });
              }}
            >
              {stage === 1 ? (
                <>
                  <FamilyChoice
                    side={invitingSide}
                    onChange={(side) => setDraft((current) => chooseSide(current, side))}
                  />
                  {couple}
                </>
              ) : (
                <>
                  {venue}
                  {functions}
                  <Personalise
                    family={family}
                    music={tracks.length > 0 && music}
                    story={story}
                    travel={travel}
                    rsvp={rsvp}
                  />
                </>
              )}
              {getError("form") && (
                <p className={styles.formError} role="alert">
                  {getError("form")}
                </p>
              )}
              <div className={guidedStyles.actions}>
                {stage === 2 && (
                  <button type="button" onClick={() => goTo("cover")}>
                    <ArrowLeft aria-hidden size={18} /> Back
                  </button>
                )}
                <button type="submit" disabled={preparing}>
                  {preparing
                    ? "Preparing preview…"
                    : stage === 1
                      ? "Continue"
                      : "Preview invitation"}
                  {stage === 1 ? (
                    <ArrowRight aria-hidden size={19} />
                  ) : (
                    <Eye aria-hidden size={19} />
                  )}
                </button>
              </div>
            </form>
          )}
        </GuidedEditor>
      </>
    );
  }

  return (
    <main
      className={cn(styles.editor, !review && sheetStyles.root)}
      data-mode={review ? "review" : "edit"}
      aria-labelledby="invitation-editor-title"
    >
      <div className={styles.inner}>
        <header className={cn(styles.intro, !review && sheetStyles.top)}>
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
              <div className={styles.reviewMusic}>{reviewMusic}</div>
              <iframe
                data-invitation-frame
                title={design.title + " guest preview"}
                src={review.frameUrl}
                className={styles.guestFrame}
                referrerPolicy="no-referrer"
              />
            </section>

            <aside className={styles.sidebar} aria-label="Share your invitation">
              <section className={styles.sharing}>
                <h2>Share your invitation</h2>
                {publish}
                <Button type="button" variant="link" disabled={preparing} onClick={editDetails}>
                  <ArrowLeft aria-hidden /> Edit details
                </Button>
              </section>
            </aside>
          </div>
        ) : (
          <div className={styles.columns}>
            <form
              ref={formRef}
              className={cn(styles.form, sheetStyles.sheet)}
              data-open={sheetOpen}
              onSubmit={submit}
              onInput={markEdited}
              onFocus={keepFieldInView}
              noValidate
            >
              <SheetBar
                label={stepInfo[step].label}
                count={stepIndex + 1 + " of " + steps.length}
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                onPrevious={stepIndex > 0 ? () => goTo(steps[stepIndex - 1]) : undefined}
                onNext={lastStep ? undefined : () => goTo(steps[stepIndex + 1])}
              />
              <nav ref={stepNav} className={styles.stepNav} aria-label="Parts of the invitation">
                <ol>
                  {steps.map((id, index) => (
                    <li key={id}>
                      <button
                        type="button"
                        aria-current={id === step ? "step" : undefined}
                        onClick={() => goTo(id)}
                      >
                        <span>{index + 1}</span> {stepInfo[id].label}
                      </button>
                    </li>
                  ))}
                </ol>
                <p>{stepInfo[step].hint}</p>
              </nav>

              <div className={cn(styles.fields, sheetStyles.fields)}>
                {couple}
                {venue}
                {functions}
                {step === "extras" && <div className={styles.panel}>{music}</div>}
                <details data-step="extras" className={cn(styles.optionalPanel, off("extras"))}>
                  <summary>
                    {journey ? "Story, travel, RSVP and photos" : "RSVP contact and photos"}
                  </summary>
                  <div className={styles.disclosureFields}>
                    {journey && (
                      <>
                        {story}
                        {travel}
                      </>
                    )}
                    {rsvp}
                  </div>
                </details>

                {family && (
                  <details data-step="family" className={cn(styles.optionalPanel, off("family"))}>
                    <summary>Family invitation and blessings</summary>
                    {family}
                  </details>
                )}

                {getError("form") && (
                  <p className={styles.formError} role="alert">
                    {getError("form")}
                  </p>
                )}
              </div>
              <div className={cn(styles.submit, sheetStyles.actions)}>
                {stepIndex > 0 && (
                  <Button
                    size="lg"
                    variant="outline"
                    className={styles.backButton}
                    onClick={() => goTo(steps[stepIndex - 1])}
                  >
                    <ArrowLeft aria-hidden /> Back
                  </Button>
                )}
                {!lastStep && (
                  <Button size="lg" onClick={nextStep}>
                    Next: {stepInfo[steps[stepIndex + 1]].label} <ArrowRight aria-hidden />
                  </Button>
                )}
                <Button
                  type="submit"
                  size="lg"
                  disabled={preparing}
                  className={cn(!lastStep && styles.offStep)}
                >
                  <Eye aria-hidden /> {preparing ? "Preparing preview…" : "Preview invitation"}
                </Button>
              </div>
            </form>

            <aside className={cn(styles.sidebar, sheetStyles.stage)} aria-label="Live preview">
              <section className={styles.livePreview}>
                <div className={styles.livePreviewHeading}>
                  <p>Live preview</p>
                  <span>{stepInfo[step].label}</span>
                </div>
                <div className={styles.liveFrameWrap}>
                  {/* The sandbox keeps the design's links, pop-ups and downloads inside the frame. */}
                  <iframe
                    ref={livePreview}
                    title={design.title + " live invitation preview"}
                    src={design.guest + editorPreviewQuery}
                    className={styles.liveFrame}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                  />
                </div>
                <p className={styles.livePreviewNote}>
                  Sample details show until you add yours. Scroll the preview to move through the
                  invitation.
                </p>
              </section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

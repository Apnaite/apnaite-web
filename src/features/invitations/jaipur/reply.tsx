"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Check, Download, Feather, Share2 } from "lucide-react";
import s from "./reply.module.css";

import type { BloomInvitation } from "../bloom/content";
import { weddingDateLabel } from "../bloom/calendar";

type Answer = {
  name: string;
  guests: number;
  celebrations: string[];
  wish: string;
};

function snapshot(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function restore(raw: string | null, events: string[]): Answer | null {
  if (!raw) return null;
  try {
    const a = JSON.parse(raw);
    if (
      typeof a.name === "string" &&
      a.name.trim() &&
      a.name.length <= 70 &&
      Number.isInteger(a.guests) &&
      a.guests >= 0 &&
      a.guests <= 6 &&
      Array.isArray(a.celebrations) &&
      a.celebrations.every((event: string) => events.includes(event)) &&
      typeof a.wish === "string" &&
      a.wish.length <= 500
    )
      return a;
  } catch {
    // Start with a blank reply if this browser has an older or incomplete entry.
  }
  return null;
}

function note(a: Answer, names: string) {
  const attending = a.guests === 1 ? "I’ll be there" : "There will be " + a.guests + " of us";
  const list = new Intl.ListFormat("en-IN").format(a.celebrations);
  return [
    "Dear " + names + ",",
    a.guests
      ? attending + " for " + list + "."
      : "I can’t join you, but I’ll be thinking of you both.",
    a.wish,
    "With love,\n" + a.name,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function ReplyForm({
  events,
  persistent,
  previous,
  onSave,
}: {
  events: string[];
  persistent: boolean;
  previous: Answer | null;
  onSave: (a: Answer) => void;
}) {
  const [attending, setAttending] = useState(previous?.guests !== 0);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const celebrations = data.getAll("celebration").map(String);
    if (attending && !celebrations.length) {
      const first = form.querySelector<HTMLInputElement>('input[name="celebration"]')!;
      first.setCustomValidity("Choose at least one celebration.");
      first.reportValidity();
      first.setCustomValidity("");
      return;
    }
    onSave({
      name: String(data.get("guest")).trim(),
      guests: attending ? Number(data.get("guests")) : 0,
      celebrations,
      wish: String(data.get("wish")).trim(),
    });
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <label className={s.field}>
        Your name
        <input
          name="guest"
          autoComplete="name"
          required
          maxLength={70}
          pattern=".*\S.*"
          title="Please enter your name."
          defaultValue={previous?.name}
        />
      </label>
      <fieldset>
        <legend>Will you be there?</legend>
        <div className={s.options}>
          <label>
            <input
              type="radio"
              name="attending"
              value="yes"
              checked={attending}
              onChange={() => setAttending(true)}
            />
            Happily, yes
          </label>
          <label>
            <input
              type="radio"
              name="attending"
              value="no"
              checked={!attending}
              onChange={() => setAttending(false)}
            />
            Sending love
          </label>
        </div>
      </fieldset>
      <fieldset hidden={!attending} disabled={!attending}>
        <label className={s.count}>
          Guests including you
          <select name="guests" defaultValue={previous?.guests || 1}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option value={n} key={n}>
                {n === 1 ? "Just me" : n + " guests"}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Celebrations you’ll attend</legend>
          <div className={s.options}>
            {events.map((title) => (
              <label key={title}>
                <input
                  type="checkbox"
                  name="celebration"
                  value={title}
                  defaultChecked={previous?.guests ? previous.celebrations.includes(title) : true}
                />
                {title}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>
      <label className={s.field}>
        A wish for the couple
        <textarea
          name="wish"
          maxLength={500}
          rows={2}
          placeholder="Optional"
          defaultValue={previous?.wish}
        />
      </label>
      <button className={s.primary} type="submit">
        <Feather size={16} aria-hidden />
        Save my reply
      </button>
      <p className={s.fine}>
        {persistent
          ? "Saved on this device only. You choose when to share it with the family."
          : "Your reply stays here until you leave this page."}
      </p>
    </form>
  );
}

function SavedNote({
  invitation,
  answer,
  temporary,
  edit,
}: {
  invitation: BloomInvitation;
  answer: Answer;
  temporary: boolean;
  edit: () => void;
}) {
  const [status, setStatus] = useState("");
  const names = invitation.names.join(" & ");
  const text = note(answer, names);

  async function share() {
    setStatus("");
    try {
      if (navigator.share) {
        await navigator.share({
          title: names + " · " + weddingDateLabel(invitation.weddingDate),
          text,
        });
      } else {
        await navigator.clipboard.writeText(text);
        setStatus("Reply copied. Paste it into a message for the family.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setStatus("Select and copy the note above, or download it to share.");
    }
  }

  return (
    <div className={s.saved}>
      <p className={s.fine}>
        <Check size={14} aria-hidden />
        {temporary ? "Saved until you leave this page." : "Saved on this device."} Share your note
        to let the family know.
      </p>
      <p className={s.letter}>{text}</p>
      {invitation.hostPhone ? (
        <a
          className={s.primary}
          href={"https://wa.me/" + invitation.hostPhone + "?text=" + encodeURIComponent(text)}
          target="_blank"
          rel="noreferrer"
        >
          RSVP on WhatsApp
        </a>
      ) : (
        <button className={s.primary} type="button" onClick={share}>
          <Share2 size={16} aria-hidden />
          Share reply
        </button>
      )}
      <div className={s.links}>
        <button type="button" onClick={edit}>
          <Feather size={14} aria-hidden />
          Edit reply
        </button>
        <a
          download="Wedding-RSVP.txt"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
        >
          <Download size={14} aria-hidden />
          Download
        </a>
      </div>
      <p className={s.fine} role="status">
        {status}
      </p>
    </div>
  );
}

function Jewel() {
  return (
    <svg
      className={s.jewel}
      viewBox="0 0 170 40"
      fill="none"
      stroke="currentColor"
      strokeWidth=".9"
      aria-hidden="true"
    >
      <path d="M1 22H39M131 22H169M43 22C56 4 64 38 79 22M91 22C106 38 114 4 127 22" />
      <path d="M52 22q7-17 20-8Q62 5 82 19M118 22q-7-17-20-8Q108 5 88 19" />
      <path d="M85 2Q70 19 85 31Q100 19 85 2ZM85 10Q77 20 85 26Q93 20 85 10Z" />
      <path d="M85 12Q79 20 85 24Q91 20 85 12Z" fill="currentColor" />
      {[40, 52, 118, 130].map((x) => (
        <circle key={x} cx={x} cy="22" r="1.8" fill="currentColor" />
      ))}
      <circle cx="85" cy="36" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function Reply({
  invitation,
  editing: preview,
  slug,
  sample,
  sampleCity = "Jaipur",
}: {
  invitation: BloomInvitation;
  editing: boolean;
  slug: string;
  sample: boolean;
  sampleCity?: string;
}) {
  const { events, names, hostPhone, galleryUrl, weddingDate, venue } = invitation;
  // Separate replies by the actual set of celebrations this guest can see.
  const ids = events.map((event) => event.id);
  const key = preview
    ? null
    : sample
      ? "apnaite:sample:rsvp:" + slug
      : ids.length && ids.every(Boolean)
        ? "apnaite:rsvp:" + ids.join(":")
        : null;
  const titles = events.map((event) =>
    events.some((other) => other !== event && other.title === event.title)
      ? [event.title, event.date, event.time].join(" · ")
      : event.title,
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? snapshot(key) : null),
    () => null,
  );
  const [edited, setEdited] = useState<Answer | null>(null);
  const [temporary, setTemporary] = useState(false);
  const [editing, setEditing] = useState(false);
  const header = useRef<HTMLHeadingElement>(null);
  const answer = edited ?? restore(raw, titles);

  function focusTitle() {
    header.current?.focus({ preventScroll: true });
    header.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function save(value: Answer) {
    try {
      if (key) localStorage.setItem(key, JSON.stringify(value));
      setTemporary(!key);
    } catch {
      setTemporary(true);
    }
    setEdited(value);
    setEditing(false);
    focusTitle();
  }

  return (
    <section
      className={s.reply}
      id="reply"
      data-editor-section="extras"
      aria-labelledby="reply-title"
    >
      <div className={s.paper}>
        <Jewel />
        <h2 className={s.heading} id="reply-title" ref={header} tabIndex={-1}>
          <span>R S V P</span>
          {answer && !editing ? (
            <>
              Your <i>reply</i>
            </>
          ) : (
            <>
              A note <i>from you</i>
            </>
          )}
        </h2>
        {preview && hostPhone && <p className={s.fine}>WhatsApp · +{hostPhone}</p>}
        {galleryUrl && (
          <div className={s.links}>
            <a href={galleryUrl} target="_blank" rel="noreferrer">
              Photo album ↗
            </a>
          </div>
        )}
        {answer && !editing ? (
          <SavedNote
            invitation={invitation}
            answer={answer}
            temporary={temporary}
            edit={() => {
              setEditing(true);
              focusTitle();
            }}
          />
        ) : (
          <ReplyForm persistent={!!key} events={titles} onSave={save} previous={answer} />
        )}
      </div>
      <footer className={s.farewell}>
        <Jewel />
        <p>With love</p>
        <div className={s.signature}>
          {names[0]} <i>&amp;</i> {names[1]}
        </div>
        <div className={s.place}>
          {weddingDateLabel(weddingDate)} <span>✦</span> {sample ? sampleCity : venue}
        </div>
      </footer>
    </section>
  );
}

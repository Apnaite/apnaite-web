"use client";

import { Check, MessageCircle, Minus, Plus, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { scheduleDay, scheduleTime } from "../bloom/calendar";
import { isPreviewFrame } from "../components/editor-preview";
import { replyKey, requestReply, type RsvpLink } from "../events/guest-rsvp";
import type { RsvpAnswer, RsvpReply } from "../events/types";
import { ReplyActions } from "./reply-actions";
import s from "./journey.module.css";
import styles from "./live-reply.module.css";

type Loaded = { key: string; previous: RsvpReply | null };
type State = Loaded | { error: string } | null;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Your RSVP is unavailable. Please try again.";
}

/** Inside the existing themed RSVP chapter, or the details dialog of a two-page card. */
export function LiveReply({ link, hostPhone }: { link: RsvpLink; hostPhone?: string }) {
  const [state, setState] = useState<State>(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    // Editor/review frames can briefly render the server's guest markup during hydration.
    if (isPreviewFrame()) return;
    let active = true;
    async function load() {
      const key = await replyKey(link);
      if (!active) return;
      const previous = await requestReply(link.token, key);
      if (active) setState({ key, previous });
    }
    load().catch((error) => {
      if (active) setState({ error: errorMessage(error) });
    });
    return () => {
      active = false;
    };
  }, [link, attempt]);

  if (state && "key" in state)
    return <ReplyForm link={link} loaded={state} hostPhone={hostPhone} />;
  return (
    <section className={s.reply}>
      <small>Kindly reply</small>
      {state ? (
        <>
          <p role="alert">{state.error}</p>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              setState(null);
              retry((n) => n + 1);
            }}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status">Checking your RSVP…</p>
      )}
    </section>
  );
}

function Counter({
  label,
  event,
  count,
  max,
  onChange,
}: {
  label: "Adults" | "Children";
  event: string;
  count: number;
  max: number;
  onChange: (count: number) => void;
}) {
  const unit = label === "Adults" ? "adult" : "child";
  return (
    <div className={styles.counter} role="group" aria-label={label + " for " + event}>
      <span>{label}</span>
      <div>
        <button
          type="button"
          aria-label={"Remove " + unit + " for " + event}
          disabled={count === 0}
          onClick={() => onChange(count - 1)}
        >
          <Minus size={16} aria-hidden />
        </button>
        <b aria-live="polite">{count}</b>
        <button
          type="button"
          aria-label={"Add " + unit + " for " + event}
          disabled={count >= max}
          onClick={() => onChange(count + 1)}
        >
          <Plus size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}

function attendance({ adults, children }: Pick<RsvpAnswer, "adults" | "children">) {
  if (!adults && !children) return "Unable to attend";
  return [
    adults && (adults === 1 ? "1 adult" : adults + " adults"),
    children && (children === 1 ? "1 child" : children + " children"),
  ]
    .filter(Boolean)
    .join(", ");
}

function ReplyForm({
  link,
  loaded,
  hostPhone,
}: {
  link: RsvpLink;
  loaded: Loaded;
  hostPhone?: string;
}) {
  const { functions, viewer } = link;
  const { previous } = loaded;
  const [saved, setSaved] = useState(previous);
  const [name, setName] = useState(previous?.name ?? viewer?.name ?? "");
  const [wish, setWish] = useState(previous?.wish ?? "");
  const [answers, setAnswers] = useState<RsvpAnswer[]>(() =>
    functions.map(
      ({ id }) =>
        previous?.answers.find((a) => a.functionId === id) ?? {
          functionId: id,
          adults: 1,
          children: 0,
        },
    ),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const maxAdults = viewer?.maxAdults ?? 20;
  const maxChildren = viewer?.maxChildren ?? 20;
  const overLimit = answers.some((a) => a.adults > maxAdults || a.children > maxChildren);
  const confirmed =
    saved &&
    name.trim() === saved.name &&
    wish.trim() === saved.wish &&
    answers.every((a) =>
      saved.answers.some(
        (b) => b.functionId === a.functionId && a.adults === b.adults && a.children === b.children,
      ),
    );

  function change(index: number, update: Partial<Pick<RsvpAnswer, "adults" | "children">>) {
    setError("");
    setAnswers((old) => old.map((answer, i) => (i === index ? { ...answer, ...update } : answer)));
  }

  async function submit() {
    if (confirmed || busy || overLimit || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const reply = await requestReply(link.token, loaded.key, {
        name: name.trim(),
        wish: wish.trim(),
        answers,
      });
      if (reply) {
        setName(reply.name);
        setWish(reply.wish);
        setSaved(reply);
      }
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const summary = [
    link.title + " · RSVP from " + name.trim(),
    ...functions.map(
      (event, i) =>
        event.name +
        " · " +
        scheduleDay(event.date) +
        " · " +
        scheduleTime(event.date, event.startTime) +
        " — " +
        attendance(answers[i]),
    ),
    wish.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form
      className={s.reply + " " + styles.live}
      data-live-rsvp=""
      onChange={() => setError("")}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <small>Kindly reply</small>
      <h2>Will you join us?</h2>
      <p>Choose how many will attend each gathering. Set the counts to zero if you can’t join.</p>
      {viewer && (
        <p>Up to {attendance({ adults: maxAdults, children: maxChildren })} per gathering.</p>
      )}
      <fieldset disabled={busy}>
        <label>
          Your name
          <input
            name="guest"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            pattern=".*\S.*"
            maxLength={85}
          />
        </label>
        <div className={styles.functions}>
          {functions.map((event, i) => (
            <section className={styles.function} key={event.id} aria-label={event.name}>
              <b>{event.name}</b>
              <time dateTime={event.date + "T" + event.startTime + ":00+05:30"}>
                {scheduleDay(event.date)} · {scheduleTime(event.date, event.startTime)} IST
              </time>
              <div className={styles.counters}>
                <Counter
                  label="Adults"
                  event={event.name}
                  count={answers[i].adults}
                  max={maxAdults}
                  onChange={(adults) => change(i, { adults })}
                />
                {(maxChildren > 0 || answers[i].children > 0) && (
                  <Counter
                    label="Children"
                    event={event.name}
                    count={answers[i].children}
                    max={maxChildren}
                    onChange={(children) => change(i, { children })}
                  />
                )}
              </div>
            </section>
          ))}
        </div>
        <label>
          Note for the hosts (optional)
          <textarea
            name="wish"
            rows={3}
            maxLength={500}
            value={wish}
            onChange={(event) => setWish(event.target.value)}
          />
        </label>
      </fieldset>
      {!viewer && <p>Use this browser to edit your reply on this shared invitation.</p>}
      {overLimit && (
        <p role="alert">
          Your invitation has changed. Reduce the counts to match the new guest limits.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <button
        type="submit"
        className={s.button}
        disabled={busy || overLimit || !!confirmed || !name.trim()}
      >
        {confirmed && !overLimit ? (
          <>
            <Check size={16} aria-hidden /> RSVP saved
          </>
        ) : (
          <>
            <Send size={16} aria-hidden />
            {busy ? "Saving…" : saved ? "Update RSVP" : "Send RSVP"}
          </>
        )}
      </button>
      {confirmed && !overLimit && (
        <div role="status">
          <p>RSVP saved. Your hosts can see your reply.</p>
          <details>
            <summary>View reply</summary>
            <p className={s.message}>{summary}</p>
          </details>
          {hostPhone && (
            <a
              className={s.button}
              target="_blank"
              rel="noreferrer"
              href={
                "https://wa.me/" +
                hostPhone.replace(/\D/g, "") +
                "?text=" +
                encodeURIComponent(summary)
              }
            >
              <MessageCircle size={16} aria-hidden /> Share with host on WhatsApp
            </a>
          )}
          <ReplyActions text={summary} title="RSVP" />
        </div>
      )}
    </form>
  );
}

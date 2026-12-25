"use client";

import { MessageCircle, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useId, useState, type FormEvent } from "react";

import { scheduleDay } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import styles from "./rsvp.module.css";

type Props = { invitation: BloomInvitation; isSample: boolean };

function Divider() {
  return (
    <Image
      className={styles.divider}
      src="/images/invitation-templates/sheesh-mahal/divider.webp"
      alt=""
      width={152}
      height={30}
    />
  );
}

function SignOff({ invitation, isSample }: Props) {
  const [first, second] = invitation.names;
  const initials = invitation.names.map((name) => Array.from(name)[0]?.toLocaleUpperCase());
  const signOff = isSample
    ? "the Sharma and Mehra families"
    : invitation.family?.hosts || "our families";

  return (
    <footer className={styles.footer}>
      <Divider />
      <p className={styles.signOff}>With love, {signOff}</p>
      <div className={styles.seal} aria-hidden>
        <span className={styles.sealCaption}>Together</span>
        <span className={styles.monogram}>
          <span>{initials[0]}</span>
          <span>{initials[1]}</span>
        </span>
        <span className={styles.sealMark}>✦</span>
      </div>
      <p className={styles.names}>
        {first} &amp; {second}
      </p>
      <Link href="/" className={styles.credit}>
        Invite made with <span aria-hidden>✦</span> Apnaite
      </Link>
    </footer>
  );
}

export function SheeshMahalRsvp({ invitation, isSample }: Props) {
  const headingId = useId();
  const [guestName, setGuestName] = useState("");
  const [counts, setCounts] = useState(() => invitation.events.map(() => 1));
  const [preview, setPreview] = useState("");
  const phone = /^[1-9]\d{7,14}$/.test(invitation.hostPhone) ? invitation.hostPhone : "";

  function adjustCount(index: number, change: number) {
    setCounts((current) =>
      current.map((count, position) => (position === index ? Math.max(0, count + change) : count)),
    );
    setPreview("");
  }

  function prepareReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = guestName.trim();
    if (!name) return;

    const names = invitation.names.join(" and ");
    const attendance = invitation.events.map(({ title, date }, index) => {
      const count = counts[index];
      const text = count === 0 ? "Unable to attend" : count + (count === 1 ? " guest" : " guests");
      return title + " (" + scheduleDay(date) + ") — " + text;
    });
    const message = [
      "Hello " + names + ", this is " + name + ".",
      "Our family’s RSVP",
      ...attendance,
    ].join("\n");
    if (isSample) {
      setPreview(message);
      return;
    }

    const destination = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
    window.open(destination, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className={styles.section} aria-labelledby={headingId} data-editor-section="extras">
        <Divider />
        <h2 id={headingId}>Will you join us?</h2>
        <p className={styles.intro}>
          Please let us know how many of you are coming to each function.
        </p>
        <form className={styles.form} onSubmit={prepareReply}>
          <label className={styles.nameField}>
            <span>Your name</span>
            <input
              name="guest-name"
              autoComplete="name"
              placeholder="e.g. Shreya Sharma"
              required
              maxLength={60}
              value={guestName}
              onChange={(event) => {
                setGuestName(event.target.value);
                setPreview("");
              }}
            />
          </label>
          <ul className={styles.events} aria-label="Guest count by function">
            {invitation.events.map(({ title, date, time }, index) => (
              <li className={styles.event} key={title + date + time + index}>
                <div className={styles.eventTitle}>
                  <p>{title}</p>
                  <time dateTime={date}>{scheduleDay(date)}</time>
                </div>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    aria-label={"One fewer for " + title}
                    onClick={() => adjustCount(index, -1)}
                    disabled={counts[index] === 0}
                  >
                    <Minus size={15} strokeWidth={1.6} aria-hidden />
                  </button>
                  <output aria-label={title + " guest count"}>{counts[index]}</output>
                  <button
                    type="button"
                    aria-label={"One more for " + title}
                    onClick={() => adjustCount(index, 1)}
                  >
                    <Plus size={15} strokeWidth={1.6} aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button type="submit" className={styles.submit} disabled={!guestName.trim()}>
            <MessageCircle size={17} strokeWidth={1.55} aria-hidden /> Send on WhatsApp
          </button>
          <p className={styles.helper}>
            {isSample
              ? "Try it to see the reply your guests can send."
              : phone
                ? "WhatsApp opens with your reply ready to send."
                : "Choose the host’s contact in WhatsApp to send your reply."}
          </p>
          <div className={styles.preview} role="status">
            {preview}
          </div>
        </form>
      </section>
      <SignOff invitation={invitation} isSample={isSample} />
    </>
  );
}

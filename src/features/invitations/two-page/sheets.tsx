"use client";

import { ArrowDown, MapPin, MessageCircle, Send } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type Ref } from "react";

import { Dialog } from "@/components/ui/dialog";
import { useGuestMode } from "../components/editor-preview";
import { useRsvpLink } from "../events/guest-rsvp";
import { LiveReply } from "../scenes/live-reply";
import { scheduleTime } from "../bloom/calendar";
import type { CardDesign } from "./content";
import { coverDate, type CardDetails } from "./details";
import { CardCover } from "./cover";
import styles from "./paper.module.css";

/** The card's second page: when, where, the hosts' note and how to reply. */
export function CardDetailSheet({
  design,
  details,
  id,
  ref,
  headingAs: Heading = "h2",
}: {
  design: CardDesign;
  details: CardDetails;
  id?: string;
  ref?: Ref<HTMLElement>;
  headingAs?: "h2" | "p";
}) {
  const headingId = useId();
  const { framed } = useGuestMode(false);
  const saved = useRsvpLink();
  const link = framed ? null : saved;
  const [replyOpen, setReplyOpen] = useState(false);
  const location = details.venue + ", " + details.address;
  const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location);
  const reply = encodeURIComponent(
    "Hi! I’m replying to your invitation for " +
      details.title +
      " on " +
      coverDate(details.date) +
      ".",
  );

  return (
    <section
      id={id}
      ref={ref}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={styles.sheet + " " + styles.detailSheet}
      data-design={design.id}
    >
      <div className={styles.detailTrim}>
        <Image src={design.artwork} alt="" fill sizes="(max-width: 45rem) 92vw, 30rem" />
      </div>
      <div className={styles.detailCopy}>
        <Heading id={headingId} className={styles.detailsTitle}>
          Event details
        </Heading>
        <dl className={styles.facts}>
          <div>
            <dt>When</dt>
            <dd>
              <time dateTime={details.date + "T" + details.time + ":00+05:30"}>
                <span>{coverDate(details.date)}</span>
                <span>{scheduleTime(details.date, details.time)} IST</span>
              </time>
            </dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>
              <span>{details.venue}</span>
              <span className={styles.address}>{details.address}</span>
            </dd>
          </div>
        </dl>
        {details.note && <p className={styles.note}>{details.note}</p>}
        <div className={styles.detailActions}>
          {link && (
            <button
              className={styles.rsvp}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setReplyOpen(true)}
            >
              <Send size={15} aria-hidden /> RSVP
            </button>
          )}
          <a href={maps} target="_blank" rel="noreferrer">
            <MapPin size={15} aria-hidden /> Directions
          </a>
          {details.whatsapp && (
            <a
              href={"https://wa.me/" + details.whatsapp + "?text=" + reply}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={15} aria-hidden /> {link ? "WhatsApp host" : "RSVP on WhatsApp"}
            </a>
          )}
        </div>
      </div>
      {link && (
        <Dialog
          open={replyOpen}
          onOpenChange={setReplyOpen}
          aria-label="RSVP"
          closeLabel="Close RSVP"
          className={styles.replyDialog}
        >
          {replyOpen && <LiveReply key={link.token} link={link} hostPhone={details.whatsapp} />}
        </Dialog>
      )}
    </section>
  );
}

export function CardSheets({
  design,
  details,
  isEditorPreview = false,
}: {
  design: CardDesign;
  details: CardDetails;
  isEditorPreview?: boolean;
}) {
  const detailsRef = useRef<HTMLElement>(null);
  const detailsId = useId();

  function showDetails() {
    const section = detailsRef.current;
    if (!section) return;
    // The share URL stores the guest details in its fragment, so keep it on page turns.
    section.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
  }

  return (
    <div className={styles.spreadRegion}>
      <div className={styles.spread}>
        <div className={styles.coverPage}>
          <CardCover design={design} details={details} titleAs={isEditorPreview ? "p" : "h1"} />
          <button
            type="button"
            className={styles.turnPage}
            data-open-invitation
            aria-controls={detailsId}
            onClick={showDetails}
          >
            View event details <ArrowDown size={16} aria-hidden />
          </button>
        </div>
        <CardDetailSheet design={design} details={details} id={detailsId} ref={detailsRef} />
      </div>
    </div>
  );
}

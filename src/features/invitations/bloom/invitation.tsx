"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  MessageCircle,
} from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useRef, useState } from "react";

import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useInvitationReveal } from "../components/use-invitation-reveal";

import { scheduleDay, scheduleTime, weddingCalendar, weddingDateLabel } from "./calendar";
import { bloomDesign, bloomIllustrations, bloomSample, type BloomInvitation } from "./content";
import styles from "./bloom.module.css";

function firstInitial(name: string) {
  const segment = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name);
  return Array.from(segment)[0]?.segment.toLocaleUpperCase();
}

function Gallery({ album }: { album?: string }) {
  const viewer = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function show(index: number) {
    const frame = viewer.current?.children[index] as HTMLElement | undefined;
    if (!viewer.current || !frame) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewer.current.scrollTo({ left: frame.offsetLeft, behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <section
      className={`${styles.chapter} ${styles.chapterDark}`}
      aria-labelledby="bloom-gallery"
      data-editor-section="extras"
    >
      <p className={styles.eyebrow}>An illustrated keepsake</p>
      <h2 className={styles.chapterHeading} id="bloom-gallery">
        From first light
        <br />
        to candlelight.
      </h2>
      <div
        className={styles.gallery}
        ref={viewer}
        aria-label="Invitation artwork"
        tabIndex={0}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth) setActive(Math.round(scrollLeft / clientWidth));
        }}
      >
        {bloomIllustrations.map((illustration) => (
          <figure key={illustration.file} className={styles.plate}>
            <Image
              src={`${bloomDesign.images}/${illustration.file}`}
              width={1440}
              height={960}
              sizes="(max-width: 720px) 90vw, 900px"
              alt={illustration.alt}
            />
            <figcaption>{illustration.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className={styles.galleryControls}>
        <button
          type="button"
          className={styles.buttonQuiet}
          aria-label="Previous illustration"
          onClick={() => show(active - 1)}
          disabled={active === 0}
        >
          <ArrowLeft size={18} aria-hidden />
        </button>
        <span aria-live="polite">
          {active + 1} / {bloomIllustrations.length}
        </span>
        <button
          type="button"
          className={styles.buttonQuiet}
          aria-label="Next illustration"
          onClick={() => show(active + 1)}
          disabled={active === bloomIllustrations.length - 1}
        >
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
      {album && (
        <div className={styles.actions}>
          <a href={album} target="_blank" rel="noopener noreferrer" className={styles.buttonQuiet}>
            Open our photo album <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      )}
    </section>
  );
}

function GuestReply({ invitation, isSample }: { invitation: BloomInvitation; isSample: boolean }) {
  const [reply, setReply] = useState<"yes" | "no">("yes");
  const [guestName, setGuestName] = useState("");
  const [guests, setGuests] = useState("1");
  const [wish, setWish] = useState("");
  const [selected, setSelected] = useState(() => invitation.events.map((_, i) => i));
  const [sampleMessage, setSampleMessage] = useState("");

  function prepareReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = guestName.trim();
    if (!name) return;

    const attendance =
      reply === "yes"
        ? `We'll be there. Total guests: ${guests}. Functions: ${selected.map((index) => invitation.events[index].title).join(", ")}.`
        : "We won’t be able to attend.";
    const message = [
      `Hello ${invitation.names.join(" and ")}, this is ${name}.`,
      attendance,
      wish.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
    if (isSample && !invitation.hostPhone) {
      setSampleMessage(message);
      return;
    }
    const url = `https://wa.me/${invitation.hostPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form className={styles.replyForm} onSubmit={prepareReply}>
      <label className={styles.replyField}>
        Your name
        <input
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          required
          maxLength={60}
          autoComplete="name"
        />
      </label>
      <fieldset className={styles.replyGroup}>
        <legend>Can you join us?</legend>
        <label>
          <input
            type="radio"
            name="attendance"
            checked={reply === "yes"}
            onChange={() => setReply("yes")}
          />{" "}
          Happily attending
        </label>
        <label>
          <input
            type="radio"
            name="attendance"
            checked={reply === "no"}
            onChange={() => setReply("no")}
          />{" "}
          Sending our love
        </label>
      </fieldset>
      {reply === "yes" && (
        <>
          <label className={styles.replyField}>
            Total guests
            <select value={guests} onChange={(event) => setGuests(event.target.value)}>
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <option key={count}>{count}</option>
              ))}
            </select>
          </label>
          <fieldset className={styles.replyGroup}>
            <legend>Which functions will you attend?</legend>
            {invitation.events.map(({ title }, index) => (
              <label key={index}>
                <input
                  type="checkbox"
                  checked={selected.includes(index)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setSelected((current) =>
                      checked
                        ? [...current, index].sort((a, b) => a - b)
                        : current.filter((item) => item !== index),
                    );
                  }}
                />
                {title}
              </label>
            ))}
          </fieldset>
        </>
      )}
      <label className={styles.replyField}>
        A wish for the couple <span>Optional</span>
        <textarea
          value={wish}
          maxLength={300}
          rows={3}
          onChange={(event) => setWish(event.target.value)}
        />
      </label>
      <button
        type="submit"
        className={styles.button}
        disabled={!guestName.trim() || (reply === "yes" && !selected.length)}
      >
        <MessageCircle size={17} aria-hidden />{" "}
        {isSample ? "Preview WhatsApp reply" : "Continue to WhatsApp"}
      </button>
      {!isSample && !invitation.hostPhone && (
        <p className={styles.helper}>Select the host’s contact in WhatsApp to send your reply.</p>
      )}
      {sampleMessage && (
        <p className={styles.message} role="status">
          {sampleMessage}
        </p>
      )}
    </form>
  );
}

export function BloomInvitationPage({ saved }: { saved?: BloomInvitation } = {}) {
  const { payload, pending, unsupported, invitation, isSample } = useInvitationDetails(
    bloomSample,
    saved,
  );
  if (!invitation) {
    return (
      <main className={styles.invitation}>
        <section className={`${styles.chapter} ${styles.chapterDark}`}>
          {pending ? (
            <p role="status">Opening your invitation…</p>
          ) : (
            <>
              <h1 className={styles.chapterHeading}>
                {unsupported
                  ? "This invitation needs a newer browser."
                  : "This invitation link is incomplete."}
              </h1>
              <p className={styles.intro}>
                {unsupported
                  ? "Open the same link in an updated browser."
                  : "Ask your host for the full link, or open the sample invitation."}
              </p>
              <div className={styles.actions}>
                <a href={bloomDesign.guest} className={styles.buttonQuiet}>
                  Open the sample
                </a>
              </div>
            </>
          )}
        </section>
      </main>
    );
  }

  return <BloomInvitation key={payload ?? "sample"} invitation={invitation} isSample={isSample} />;
}

function BloomInvitation({
  invitation,
  isSample,
}: {
  invitation: BloomInvitation;
  isSample: boolean;
}) {
  const { open: isOpen, openFromTap, stage, title: namesHeading } = useInvitationReveal(950);
  const schedule = useRef<HTMLElement>(null);
  const [first, second] = invitation.names;
  const dateLabel = weddingDateLabel(invitation.weddingDate);
  const mapUrl =
    invitation.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${invitation.venue}, ${invitation.address}`)}`;

  function goToSchedule() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    schedule.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
    schedule.current?.focus({ preventScroll: true });
  }

  return (
    <main className={styles.invitation}>
      <InvitationMusic design={bloomDesign.id} choice={invitation.music} sample={isSample} />
      {isSample && (
        <div className={styles.utility}>
          <Link href="/" className={styles.wordmark}>
            Apnaite
          </Link>
          <div className={styles.utilityActions}>
            <Link href={bloomDesign.editor}>
              Use this design <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        </div>
      )}
      <section
        ref={stage}
        className={styles.stage}
        data-open={isOpen}
        aria-label="Wedding invitation"
        data-editor-section="cover"
      >
        <div className={styles.scenery} aria-hidden>
          <Image src={`${bloomDesign.images}/garden.webp`} alt="" fill preload sizes="100vw" />
        </div>
        {isOpen && (
          <div className={styles.petals} aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        )}
        <div className={styles.stageInner}>
          {!isOpen && (
            <div className={styles.closedHeading}>
              <p>With the blessings of our families</p>
              <h1>A wedding in bloom.</h1>
            </div>
          )}
          <div className={styles.scrollcase}>
            <div className={styles.rod} aria-hidden />
            <div className={styles.paper} aria-hidden={!isOpen} inert={!isOpen} id="wedding-scroll">
              <span className={styles.monogram} aria-hidden>
                {firstInitial(first)} {firstInitial(second)}
              </span>
              <p className={styles.eyebrow}>The wedding of</p>
              {isOpen && (
                <h1
                  aria-label={`${first} and ${second}`}
                  ref={namesHeading}
                  tabIndex={-1}
                  className={styles.names}
                >
                  <span>{first}</span> <i>&amp;</i> <span>{second}</span>
                </h1>
              )}
              <button
                type="button"
                className={styles.dateLink}
                aria-label={`Add ${dateLabel} to your calendar`}
                onClick={() => weddingCalendar(invitation)}
              >
                <CalendarDays size={17} aria-hidden /> {dateLabel}
              </button>
              <p className={styles.venue}>
                {invitation.venue}
                <br />
                {invitation.address}
              </p>
            </div>
            <div className={styles.rod} aria-hidden />
          </div>
          <button
            type="button"
            className={styles.envelope}
            onClick={openFromTap}
            aria-expanded={isOpen}
            aria-controls="wedding-scroll"
          >
            Tap or scroll to open
          </button>
        </div>
        <button type="button" className={styles.jump} onClick={goToSchedule}>
          Explore the celebrations <ArrowDown size={16} aria-hidden />
        </button>
      </section>

      <div className={styles.chapters}>
        <section
          className={`${styles.chapter} ${styles.chapterTint}`}
          ref={schedule}
          tabIndex={-1}
          aria-labelledby="bloom-schedule"
          data-editor-section="functions"
        >
          <p className={styles.eyebrow}>Wedding programme · India time</p>
          <h2 className={styles.chapterHeading} id="bloom-schedule">
            The celebrations
          </h2>
          <ol className={styles.schedule}>
            {invitation.events.map((event, index) => (
              <li key={index} className={styles.scheduleItem}>
                <time
                  className={styles.eventDate}
                  dateTime={`${event.date}T${event.time}:00+05:30`}
                >
                  <span>{scheduleDay(event.date)}</span>
                  <span>{scheduleTime(event.date, event.time)}</span>
                </time>
                <div className={styles.eventText}>
                  <h3>{event.title}</h3>
                  {event.location && <p>{event.location}</p>}
                  {event.description && <p>{event.description}</p>}
                  {event.outfit && (
                    <p className={styles.outfit}>
                      <strong>Dress code</strong> {event.outfit}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Gallery album={invitation.galleryUrl} />
        <section
          className={styles.chapter}
          aria-labelledby="bloom-venue"
          data-editor-section="venue"
        >
          <p className={styles.eyebrow}>Getting there</p>
          <h2 className={styles.chapterHeading} id="bloom-venue">
            Meet us in the garden.
          </h2>
          <div className={styles.venueCard}>
            <h3>{invitation.venue}</h3>
            <p>{invitation.address}</p>
            <div className={styles.actions}>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.buttonQuiet}
              >
                <MapPin size={17} aria-hidden /> Get directions
              </a>
              <button
                type="button"
                className={styles.buttonQuiet}
                onClick={() => weddingCalendar(invitation)}
              >
                <CalendarDays size={17} aria-hidden /> Save the date
              </button>
            </div>
          </div>
        </section>

        <section
          className={`${styles.chapter} ${styles.chapterTint}`}
          aria-labelledby="bloom-reply"
          data-editor-section="extras"
        >
          <p className={styles.eyebrow}>RSVP &amp; wishes</p>
          <h2 className={styles.chapterHeading} id="bloom-reply">
            We’d love to see you.
          </h2>
          <p className={styles.intro}>
            {isSample
              ? "Try the reply guests can send to their hosts."
              : "Let us know which celebrations you’ll join and send a note for the couple."}
          </p>
          <GuestReply invitation={invitation} isSample={isSample} />
        </section>
      </div>
      <footer className={styles.signoff}>
        <p>With love,</p>
        <p>
          <strong>
            {first} &amp; {second}
          </strong>
        </p>
        {isSample ? (
          <Link href={bloomDesign.editor}>
            Make this invitation yours <ArrowUpRight size={14} aria-hidden />
          </Link>
        ) : (
          <Link href="/">Made with Apnaite</Link>
        )}
      </footer>
    </main>
  );
}

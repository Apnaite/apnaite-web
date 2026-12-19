"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { Dialog } from "@/components/ui";

import type { BloomInvitation } from "../bloom/content";
import styles from "./celebrations.module.css";

type Celebration = BloomInvitation["events"][number];

const programmes = [
  { file: "mehendi", label: "Shades of green", colors: ["#568151", "#9ebc74", "#e3d36e"] },
  { file: "sangeet", label: "Jewel tones & sparkle", colors: ["#304887", "#85294d", "#e3c459"] },
  { file: "haldi", label: "Yellow & white", colors: ["#edc24d", "#f4dd83", "#fffdf2"] },
  { file: "wedding", label: "Royal pastels", colors: ["#e6bfc4", "#d6ddd2", "#e9dac4"] },
] as const;

const portraits = ["one", "two", "three", "four", "five", "six"].map((name, index) => ({
  name: `portrait-${name}.webp`,
  alt: `Vivek and Tanya’s pre-wedding shoot, photograph ${index + 1}`,
}));

const timeZone = "UTC";
const dayMonth = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone });
const monthYear = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone });
const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone });
const clock = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone,
});

function dateValue(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

function ordinal(day: number) {
  if (day >= 11 && day <= 13) return `${day}TH`;
  const suffix = ["TH", "ST", "ND", "RD"][day % 10] ?? "TH";
  return `${day}${suffix}`;
}

function dateSpan(events: Celebration[]) {
  const dates = Array.from(new Set(events.map((item) => item.date))).sort();
  const first = dateValue(dates[0] ?? "");
  const last = dateValue(dates.at(-1) ?? "");
  if (Number.isNaN(first.getTime()) || Number.isNaN(last.getTime())) return null;
  if (dates.length === 1) return `${first.getUTCDate()} ${monthYear.format(first)}`;
  if (dates.length === 2 && monthYear.format(first) === monthYear.format(last)) {
    return `${first.getUTCDate()} & ${last.getUTCDate()} ${monthYear.format(last)}`;
  }
  return `${dayMonth.format(first)}–${dayMonth.format(last)} ${last.getUTCFullYear()}`;
}

function displayTime(time: string) {
  const parsed = new Date(`2000-01-01T${time}:00Z`);
  return Number.isNaN(parsed.getTime()) ? time : clock.format(parsed);
}

function programmeLocation(invite: BloomInvitation) {
  if (/\bJaipur\b/i.test(invite.address) && !/\bJaipur\b/i.test(invite.venue)) {
    return `${invite.venue}, Jaipur`;
  }
  return invite.venue;
}

function getSubSchedule(event: Celebration) {
  return (
    event.subSchedule
      ?.split("|")
      .map((line) => line.trim())
      .filter(Boolean) ?? []
  );
}

function artwork(event: Celebration, index: number) {
  const title = event.title.toLowerCase();
  if (/meh(?:e)?ndi/.test(title)) return programmes[0];
  if (title.includes("sangeet")) return programmes[1];
  if (title.includes("haldi")) return programmes[2];
  if (title.includes("vivah") || title.includes("wedding")) return programmes[3];
  return programmes[index % programmes.length];
}

function useTrack() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;

    function update() {
      frame = 0;
      if (!track) return;
      const center = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = 0;
      let distance = Infinity;
      Array.from(track.children).forEach((child, childIndex) => {
        const rect = child.getBoundingClientRect();
        const difference = Math.abs(rect.left + rect.width / 2 - center);
        if (difference >= distance) return;
        distance = difference;
        closest = childIndex;
      });
      setIndex(closest);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    track.addEventListener("scroll", schedule, { passive: true });
    schedule();

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  function goTo(next: number) {
    const track = trackRef.current;
    const item = track?.children[next];
    if (!track || !item) return;
    const viewport = track.getBoundingClientRect();
    const card = item.getBoundingClientRect();
    const left = track.scrollLeft + card.left + card.width / 2 - viewport.left - viewport.width / 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }

  return { index, trackRef, goTo };
}

function Pagination({
  trackId,
  labels,
  index,
  goTo,
}: {
  trackId: string;
  labels: string[];
  index: number;
  goTo: (index: number) => void;
}) {
  if (labels.length < 2) return null;

  return (
    <div className={styles.pagination} role="group" aria-label="Carousel controls">
      <button
        className={styles.arrow}
        type="button"
        aria-controls={trackId}
        aria-label="Previous slide"
        disabled={index === 0}
        onClick={() => goTo(index - 1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <div className={styles.dots}>
        {labels.map((label, dotIndex) => (
          <button
            key={dotIndex}
            type="button"
            className={styles.dot}
            aria-controls={trackId}
            aria-label={`Show ${label}`}
            aria-current={index === dotIndex ? "true" : undefined}
            onClick={() => goTo(dotIndex)}
          />
        ))}
      </div>
      <button
        className={styles.arrow}
        type="button"
        aria-controls={trackId}
        aria-label="Next slide"
        disabled={index >= labels.length - 1}
        onClick={() => goTo(index + 1)}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </div>
  );
}

function Palette({ theme, outfit }: { theme: (typeof programmes)[number]; outfit?: string }) {
  return (
    <span className={styles.palette}>
      <span className={styles.swatches} aria-hidden>
        {theme.colors.map((color) => (
          <span key={color} style={{ backgroundColor: color }} />
        ))}
      </span>
      <span className={styles.paletteCopy}>
        <span>Colour theme</span>
        <em>{outfit || theme.label}</em>
      </span>
    </span>
  );
}

function ProgrammePaper({
  event,
  index,
  venue,
  baseArt,
}: {
  event: Celebration;
  index: number;
  venue: string;
  baseArt: string;
}) {
  const theme = artwork(event, index);
  const date = dateValue(event.date);
  const schedule = getSubSchedule(event);

  return (
    <span className={styles.paper} data-programme={theme.file}>
      <Image
        src={`${baseArt}/${theme.file}.webp`}
        alt=""
        fill
        sizes="(min-width: 48rem) 19rem, 64vw"
        className={styles.paperImage}
      />
      <span className={styles.print}>
        <time dateTime={event.date} className={styles.numberDate}>
          {ordinal(date.getUTCDate())}
        </time>
        <span className={styles.calendarDate}>
          {monthYear.format(date)} · {weekday.format(date)}
        </span>
        {event.description ? (
          <span className={styles.printDescription}>{event.description}</span>
        ) : null}
        <strong className={styles.printTitle}>{event.title}</strong>
        {schedule.length ? (
          <span className={styles.printTime}>
            {schedule.map((line, lineIndex) => (
              <span key={lineIndex}>{line}</span>
            ))}
          </span>
        ) : (
          <time dateTime={event.time} className={styles.printTime}>
            {displayTime(event.time)} onwards
          </time>
        )}
        {venue ? (
          <span className={styles.printVenue}>
            at
            {event.location ? <> {event.location}</> : null}
            <br />
            {venue}
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function RambaghCelebrations({
  invite,
  baseArt,
}: {
  invite: BloomInvitation;
  baseArt: string;
}) {
  const sectionTitle = useId();
  const trackId = useId();
  const modalTitle = useId();
  const { index, trackRef, goTo } = useTrack();
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? undefined : invite.events[selected];
  const total = invite.events.length;
  const dateLine = dateSpan(invite.events);
  const venue = programmeLocation(invite);

  return (
    <section
      className={styles.section}
      aria-labelledby={sectionTitle}
      data-editor-section="functions"
    >
      <header className={styles.heading}>
        {dateLine ? <p className={styles.kicker}>{dateLine}</p> : null}
        <h2 id={sectionTitle}>The celebrations</h2>
        <p className={styles.hint}>
          {total === 4
            ? "Swipe to see all four, tap one to open it"
            : "Swipe through the celebrations, tap one to open it"}
        </p>
      </header>
      <ul ref={trackRef} id={trackId} className={styles.track}>
        {invite.events.map((item, eventIndex) => (
          <li key={eventIndex} className={styles.slide}>
            <button
              className={styles.slideButton}
              type="button"
              aria-label={`Open ${item.title} details`}
              onClick={() => setSelected(eventIndex)}
            >
              <ProgrammePaper event={item} index={eventIndex} venue={venue} baseArt={baseArt} />
              <span className={styles.eventCaption}>
                <span className={styles.eventTitle}>{item.title}</span>
                <span className={styles.eventDate}>
                  <time dateTime={item.date}>{dayMonth.format(dateValue(item.date))}</time>
                  {", "}
                  <time dateTime={item.time}>{displayTime(item.time)}</time>
                </span>
                <Palette theme={artwork(item, eventIndex)} outfit={item.outfit} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Pagination
        trackId={trackId}
        index={index}
        goTo={goTo}
        labels={invite.events.map((item) => item.title)}
      />

      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        aria-labelledby={modalTitle}
        closeLabel="Close celebration"
        className={styles.eventDialog}
      >
        {active && selected !== null ? (
          <article className={styles.eventDetail}>
            <div className={styles.detailPaper}>
              <ProgrammePaper event={active} index={selected} venue={venue} baseArt={baseArt} />
            </div>
            <div className={styles.detailText}>
              <h3 id={modalTitle}>{active.title}</h3>
              <p>
                {dayMonth.format(dateValue(active.date))}, {displayTime(active.time)}
              </p>
              {invite.venue ? (
                <p>
                  {invite.venue}
                  {invite.address ? `, ${invite.address}` : ""}
                </p>
              ) : null}
              {getSubSchedule(active).map((line, lineIndex) => (
                <p className={styles.detailSchedule} key={lineIndex}>
                  {line}
                </p>
              ))}
              {active.description ? (
                <p className={styles.detailDescription}>{active.description}</p>
              ) : null}
              {active.outfit ? (
                <p>
                  <strong>Dress code</strong> · {active.outfit}
                </p>
              ) : null}
              <Palette theme={artwork(active, selected)} outfit={active.outfit} />
            </div>
          </article>
        ) : null}
      </Dialog>
    </section>
  );
}

export function RambaghGallery({
  baseArt,
  album,
  isSample = true,
}: {
  baseArt: string;
  album?: string;
  isSample?: boolean;
}) {
  if (isSample) return <Gallery baseArt={baseArt} />;
  return album?.startsWith("https://") ? (
    <section
      className={`${styles.section} ${styles.album}`}
      aria-label="Wedding photographs"
      data-editor-section="extras"
    >
      <p className={styles.kicker}>Before the big day</p>
      <h2>Our photo album</h2>
      <a href={album} target="_blank" rel="noreferrer">
        Open the photo album
      </a>
    </section>
  ) : null;
}

function Gallery({ baseArt }: { baseArt: string }) {
  const sectionTitle = useId();
  const trackId = useId();
  const modalTitle = useId();
  const { index, trackRef, goTo } = useTrack();
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? undefined : portraits[selected];

  function change(direction: -1 | 1) {
    setSelected((current) =>
      current === null ? null : (current + direction + portraits.length) % portraits.length,
    );
  }

  return (
    <section className={`${styles.section} ${styles.gallery}`} aria-labelledby={sectionTitle}>
      <header className={styles.heading}>
        <p className={styles.kicker}>Before the big day</p>
        <h2 id={sectionTitle}>Pre-wedding shoot</h2>
        <p className={styles.hint}>Swipe through their favourite frames</p>
      </header>
      <ul ref={trackRef} id={trackId} className={styles.track}>
        {portraits.map((portrait, position) => (
          <li key={portrait.name} className={styles.slide}>
            <button
              type="button"
              className={styles.slideButton}
              aria-label={`Open pre-wedding photograph ${position + 1}`}
              onClick={() => setSelected(position)}
            >
              <span className={styles.portrait}>
                <Image
                  src={`${baseArt}/${portrait.name}`}
                  alt={portrait.alt}
                  fill
                  sizes="(min-width: 48rem) 19rem, 64vw"
                  className={styles.photo}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Pagination
        trackId={trackId}
        index={index}
        goTo={goTo}
        labels={portraits.map((_, position) => `photograph ${position + 1}`)}
      />

      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        aria-labelledby={modalTitle}
        closeLabel="Close photograph"
        className={styles.lightbox}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          change(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {active && selected !== null ? (
          <figure className={styles.zoom}>
            <span className={styles.zoomImage}>
              <Image
                src={`${baseArt}/${active.name}`}
                alt={active.alt}
                fill
                sizes="(min-width: 48rem) 38rem, 84vw"
                className={styles.photo}
              />
            </span>
            <figcaption>
              <button
                type="button"
                className={styles.arrow}
                aria-label="Previous photograph"
                onClick={() => change(-1)}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <p id={modalTitle} aria-live="polite">
                Pre-wedding · {selected + 1} / {portraits.length}
              </p>
              <button
                type="button"
                className={styles.arrow}
                aria-label="Next photograph"
                onClick={() => change(1)}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </figcaption>
          </figure>
        ) : null}
      </Dialog>
    </section>
  );
}

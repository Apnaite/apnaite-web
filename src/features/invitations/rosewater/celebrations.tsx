"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { Dialog } from "@/components/ui";

import type { BloomInvitation } from "../bloom/content";
import styles from "./celebrations.module.css";

type ProgrammeEvent = BloomInvitation["events"][number];

const tones = [
  {
    name: "Mehendi",
    paper: "#f1e6d9",
    art: "programme-mehendi.webp",
    colors: ["#718362", "#d6a1a7", "#d5dcb4"],
    palette: "Sage green, dusty pink and soft leaf green",
  },
  {
    name: "Sangeet",
    paper: "#f0e1e3",
    art: "programme-sangeet.webp",
    colors: ["#6e435b", "#9c615c", "#d6ad78"],
    palette: "Mulberry, warm rose and muted gold",
  },
  {
    name: "Haldi",
    paper: "#f5e9cc",
    art: "programme-haldi.webp",
    colors: ["#dcaa45", "#f0d88c", "#fff7e2"],
    palette: "Marigold, butter yellow and ivory",
  },
  {
    name: "Wedding",
    paper: "#f6e8dd",
    art: "programme-wedding.webp",
    colors: ["#8e4c5d", "#dca087", "#f1d8b2"],
    palette: "Rosewood, apricot and champagne",
  },
] as const;

const portraits = [
  { src: "portrait-one.webp", alt: "Portrait of the sample couple, first photograph" },
  { src: "portrait-two.webp", alt: "Portrait of the sample couple, second photograph" },
] as const;

const programmeDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  weekday: "long",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const eventTime = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});

function displayDate(date: string, compact = false) {
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return (compact ? shortDate : programmeDate).format(parsed);
}

function displayTime(time: string) {
  const parsed = new Date(`2000-01-01T${time}:00Z`);
  return Number.isNaN(parsed.getTime()) ? time : eventTime.format(parsed);
}

function useSnapTrack() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [bounds, setBounds] = useState({ previous: false, next: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function measure() {
      if (!track) return;
      const previous = track.scrollLeft > 2;
      const next = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
      setBounds((last) =>
        last.previous === previous && last.next === next ? last : { previous, next },
      );
    }

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    for (const item of track.children) observer.observe(item);
    track.addEventListener("scroll", measure, { passive: true });

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, []);

  function step(direction: -1 | 1) {
    const track = trackRef.current;
    const first = track?.firstElementChild;
    if (!track || !first) return;
    const left = track.scrollLeft;
    const start = first.getBoundingClientRect().left;
    const positions = Array.from(
      track.children,
      (item) => item.getBoundingClientRect().left - start,
    );
    const target =
      direction < 0
        ? (positions.findLast((position) => position < left - 3) ?? 0)
        : (positions.find((position) => position > left + 3) ?? track.scrollWidth);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return { trackRef, bounds, step };
}

function TrackControls({
  trackId,
  labels,
  bounds,
  step,
}: {
  trackId: string;
  labels: readonly [string, string];
  bounds: { previous: boolean; next: boolean };
  step: (direction: -1 | 1) => void;
}) {
  if (!bounds.previous && !bounds.next) return null;

  return (
    <div className={styles.controls}>
      <button
        type="button"
        aria-label={labels[0]}
        aria-controls={trackId}
        disabled={!bounds.previous}
        onClick={() => step(-1)}
      >
        <ArrowLeft aria-hidden size={17} />
      </button>
      <button
        type="button"
        aria-label={labels[1]}
        aria-controls={trackId}
        disabled={!bounds.next}
        onClick={() => step(1)}
      >
        <ArrowRight aria-hidden size={17} />
      </button>
    </div>
  );
}

function Swatches({ colors, label }: { colors: readonly string[]; label?: string }) {
  return (
    <span
      className={styles.swatches}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
    >
      {colors.map((color) => (
        <span key={color} style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

function eventTone(event: ProgrammeEvent, index: number) {
  const title = event.title.toLowerCase();
  return (
    tones.find((tone) => title.includes(tone.name.toLowerCase())) ?? tones[index % tones.length]
  );
}

export function RosewaterCelebrations({
  invite,
  baseArt,
}: {
  invite: BloomInvitation;
  baseArt: string;
}) {
  const titleId = useId();
  const trackId = useId();
  const detailTitleId = useId();
  const { trackRef, bounds, step } = useSnapTrack();
  const [selected, setSelected] = useState<number | null>(null);
  const event = selected === null ? undefined : invite.events[selected];
  const activeTone = event ? eventTone(event, selected ?? 0) : tones[0];

  return (
    <section
      className={styles.celebrations}
      aria-labelledby={titleId}
      data-editor-section="functions"
    >
      <div className={styles.inner}>
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.sectionLabel}>Wedding programme</p>
            <h2 id={titleId}>The celebrations</h2>
            <p>Find the timing and dress code for each gathering.</p>
          </div>
          <TrackControls
            trackId={trackId}
            bounds={bounds}
            step={step}
            labels={["Previous celebration", "Next celebration"]}
          />
        </div>

        <ul ref={trackRef} id={trackId} className={styles.programmeTrack}>
          {invite.events.map((item, index) => {
            const tone = eventTone(item, index);
            const style = {
              "--event-paper": tone.paper,
            } as CSSProperties;
            const timeId = `${trackId}-time-${index}`;
            return (
              <li key={index}>
                <button
                  type="button"
                  className={styles.eventButton}
                  style={style}
                  aria-label={`View ${item.title} details`}
                  aria-describedby={timeId}
                  onClick={() => setSelected(index)}
                >
                  <span className={styles.stationery}>
                    <span className={styles.eventArt} aria-hidden>
                      <Image
                        src={`${baseArt}/${tone.art}`}
                        alt=""
                        fill
                        sizes="(min-width: 64rem) 16rem, (min-width: 42rem) 30vw, 70vw"
                        className={styles.programmeImage}
                      />
                    </span>
                    <span className={styles.eventInk}>
                      <time dateTime={item.date}>{displayDate(item.date)}</time>
                      <span className={styles.printedTitle}>{item.title}</span>
                    </span>
                  </span>
                  <span className={styles.eventCaption}>
                    <span className={styles.eventTitle}>{item.title}</span>
                    <span className={styles.eventMeta} id={timeId}>
                      <time dateTime={item.date}>{displayDate(item.date, true)}</time>
                      <span aria-hidden> · </span>
                      <time dateTime={item.time}>{displayTime(item.time)}</time>
                    </span>
                    <span className={styles.paletteLabel}>
                      <Swatches colors={tone.colors} /> <span>Palette inspiration</span>
                    </span>
                    {item.outfit ? <span className={styles.cardOutfit}>{item.outfit}</span> : null}
                    <span className={styles.readMore}>
                      Event details <ArrowRight aria-hidden size={13} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <Dialog
        open={Boolean(event)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        aria-labelledby={detailTitleId}
        closeLabel="Close event details"
        className={styles.eventDialog}
      >
        {event ? (
          <article className={styles.eventDetail}>
            <p className={styles.sectionLabel}>{displayDate(event.date)}</p>
            <h3 id={detailTitleId}>{event.title}</h3>
            <p className={styles.detailTime}>
              <time dateTime={event.time}>{displayTime(event.time)}</time>
              <span>{[event.location, invite.venue].filter(Boolean).join(" · ")}</span>
            </p>
            {event.description ? (
              <p className={styles.eventDescription}>{event.description}</p>
            ) : null}
            {event.outfit ? (
              <dl className={styles.dressDetail}>
                <div>
                  <dt>Dress code</dt>
                  <dd>{event.outfit}</dd>
                </div>
              </dl>
            ) : null}
            <p className={styles.paletteLabel}>
              <Swatches colors={activeTone.colors} label={activeTone.palette} /> Palette inspiration
            </p>
          </article>
        ) : null}
      </Dialog>
    </section>
  );
}

export function RosewaterGallery({
  baseArt,
  album,
  isSample = true,
}: {
  baseArt: string;
  album?: string;
  isSample?: boolean;
}) {
  if (!isSample) {
    return album?.startsWith("https://") ? <AlbumLink album={album} /> : null;
  }

  return <SampleGallery baseArt={baseArt} />;
}

function AlbumLink({ album }: { album: string }) {
  const titleId = useId();
  return (
    <section className={styles.gallery} aria-labelledby={titleId} data-editor-section="extras">
      <div className={styles.inner}>
        <div className={styles.album}>
          <h2 id={titleId}>Our photo album</h2>
          <a href={album} target="_blank" rel="noreferrer">
            Open our photo album <ArrowRight aria-hidden size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

function SampleGallery({ baseArt }: { baseArt: string }) {
  const titleId = useId();
  const trackId = useId();
  const dialogTitleId = useId();
  const { trackRef, bounds, step } = useSnapTrack();
  const [photo, setPhoto] = useState<number | null>(null);
  const active = photo === null ? undefined : portraits[photo];
  const changePhoto = (step: -1 | 1) =>
    setPhoto((current) =>
      current === null ? null : (current + step + portraits.length) % portraits.length,
    );

  return (
    <section className={styles.gallery} aria-labelledby={titleId}>
      <div className={styles.inner}>
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.sectionLabel}>Sample photographs</p>
            <h2 id={titleId}>Pre-wedding gallery</h2>
          </div>
          <TrackControls
            trackId={trackId}
            bounds={bounds}
            step={step}
            labels={["Previous gallery photograph", "Next gallery photograph"]}
          />
        </div>
        <ul ref={trackRef} id={trackId} className={styles.galleryTrack}>
          {portraits.map((item, index) => (
            <li key={item.src}>
              <button
                type="button"
                aria-label={`Enlarge photograph ${index + 1}`}
                className={styles.photoButton}
                onClick={() => setPhoto(index)}
              >
                <span className={styles.photoFrame}>
                  <Image
                    src={`${baseArt}/${item.src}`}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 46rem) 29rem, 72vw"
                    className={styles.photo}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setPhoto(null);
        }}
        aria-labelledby={dialogTitleId}
        closeLabel="Close enlarged photograph"
        className={styles.photoDialog}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            changePhoto(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {active && photo !== null ? (
          <figure className={styles.enlargedPhoto}>
            <div className={styles.zoomFrame}>
              <Image
                src={`${baseArt}/${active.src}`}
                alt={active.alt}
                fill
                sizes="(min-width: 44rem) 38rem, 85vw"
              />
            </div>
            <figcaption>
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={() => changePhoto(-1)}
              >
                <ArrowLeft aria-hidden size={18} />
              </button>
              <p id={dialogTitleId} aria-live="polite">
                Photograph {photo + 1} of {portraits.length}
              </p>
              <button type="button" aria-label="Next photograph" onClick={() => changePhoto(1)}>
                <ArrowRight aria-hidden size={18} />
              </button>
            </figcaption>
          </figure>
        ) : null}
      </Dialog>
    </section>
  );
}

"use client";

import { ArrowUpRight, CalendarDays, MapPin, Music2, TrainFront, Plane } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import { scheduleDay, scheduleTime, weddingCalendar, weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import styles from "./chapters.module.css";

const art = "/images/invitation-templates/sheesh-mahal/";
const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" });
const longDay = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  weekday: "long",
  timeZone: "UTC",
});
const story = [
  ["Holi 2021", "A chance meeting among friends in Indore"],
  ["2023", "Indore to Bengaluru, one long phone call at a time"],
  ["Diwali 2025", "Our two families made it official over mithai"],
];
const photoCaptions = [
  "Our first portrait",
  "A quiet afternoon",
  "All smiles",
  "Under the bougainvillea",
  "For the family album",
];

type FunctionDetails = BloomInvitation["events"][number];

function Flourish() {
  return (
    <Image className={styles.flourish} src={art + "divider.webp"} width={300} height={60} alt="" />
  );
}

function Heading({ children }: { children: string }) {
  return (
    <header className={styles.sectionHead}>
      <h2>{children}</h2>
      <Flourish />
    </header>
  );
}

function ScratchTile({ label, value }: { label: string; value: string }) {
  const [revealed, setRevealed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<{ id: number; x: number; y: number; length: number } | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!surface || !context) return;
    const width = surface.width;
    const height = surface.height;
    const foil = context.createLinearGradient(width * 0.1, 0, width, height);
    for (const [stop, color] of [
      [0, "#a7813e"],
      [0.27, "#e4cf97"],
      [0.44, "#fff2ca"],
      [0.58, "#d8bd7d"],
      [0.8, "#e8d6a1"],
      [1, "#a9864c"],
    ] as const)
      foil.addColorStop(stop, color);
    context.fillStyle = foil;
    context.fillRect(0, 0, width, height);
    context.beginPath();
    context.roundRect(9, 9, width - 18, height - 18, 15);
    context.lineWidth = 1;
    context.strokeStyle = "#fff3d6";
    context.stroke();
    context.fillStyle = "#fff9e6";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "43px serif";
    context.fillText("✦", width / 2, height / 2);
  }, []);

  function scratch(event: PointerEvent<HTMLButtonElement>, begin: boolean) {
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!surface || !context || revealed || (!begin && stroke.current?.id !== event.pointerId))
      return;
    const rect = surface.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * surface.width) / rect.width;
    const y = ((event.clientY - rect.top) * surface.height) / rect.height;
    const previous = stroke.current;
    const length =
      begin || !previous ? 0 : previous.length + Math.hypot(x - previous.x, y - previous.y);
    context.save();
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.lineCap = "round";
    context.lineWidth = 46;
    context.moveTo(previous && !begin ? previous.x : x - 0.1, previous && !begin ? previous.y : y);
    context.lineTo(x, y);
    context.stroke();
    context.restore();
    stroke.current = { id: event.pointerId, x, y, length };
    if (length > 140) setRevealed(true);
  }

  return (
    <div className={styles.scratchItem}>
      <button
        type="button"
        className={styles.scratchTile}
        aria-label={
          revealed ? label + ": " + value : "Scratch to reveal the " + label.toLowerCase()
        }
        aria-pressed={revealed}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || revealed) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          scratch(event, true);
        }}
        onPointerMove={(event) => scratch(event, false)}
        onPointerUp={() => {
          stroke.current = null;
        }}
        onPointerCancel={() => {
          stroke.current = null;
        }}
        onClick={() => setRevealed(true)}
      >
        <span aria-hidden="true">{value}</span>
        {revealed ? null : <canvas ref={canvas} width={228} height={276} aria-hidden="true" />}
      </button>
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
    </div>
  );
}

function DateChapter({ invitation }: { invitation: BloomInvitation }) {
  const date = new Date(invitation.weddingDate + "T12:00:00Z");
  const wedding = invitation.events.find((event) => event.date === invitation.weddingDate);
  const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" }).format(
    date,
  );
  return (
    <section className={styles.chapter} id="paper" data-editor-section="cover">
      <Heading>The Date</Heading>
      <p className={styles.scrapePrompt}>✦ Scratch to reveal the date ✦</p>
      <div className={styles.scratchTiles}>
        <ScratchTile label="Day" value={String(date.getUTCDate())} />
        <ScratchTile label="Month" value={monthFormat.format(date)} />
        <ScratchTile label="Year" value={String(date.getUTCFullYear())} />
      </div>
      <p className={styles.dateLine}>
        {weekday}
        {wedding && ", at " + scheduleTime(wedding.date, wedding.time)}
      </p>
      <p className={styles.smallDetail}>{wedding?.location || invitation.venue}</p>
      <button
        type="button"
        className={styles.textAction}
        onClick={() =>
          weddingCalendar(
            invitation,
            wedding ? { time: wedding.time, durationMinutes: 180 } : undefined,
          )
        }
      >
        <CalendarDays size={13} aria-hidden="true" /> Add to calendar
      </button>
    </section>
  );
}

function Letter({ invitation, isSample }: { invitation: BloomInvitation; isSample: boolean }) {
  const fullNames = invitation.family?.fullNames;
  const hosts = invitation.family?.hosts;
  return (
    <section className={styles.letter} aria-label="Formal invitation" data-editor-section="family">
      <Flourish />
      <p className={styles.devotion} lang="hi">
        ॥ श्री गणेशाय नमः ॥
      </p>
      <p className={styles.letterIntro}>
        With the blessings of our elders, we invite you to the wedding of
      </p>
      <p className={styles.letterName}>{fullNames?.[0] || invitation.names[0]}</p>
      {isSample && (
        <p className={styles.smallDetail}>Daughter of Smt. Anjali &amp; Shri Rajeev Sharma</p>
      )}
      <p className={styles.letterJoin}>with</p>
      <p className={styles.letterName}>{fullNames?.[1] || invitation.names[1]}</p>
      {isSample && <p className={styles.smallDetail}>Son of Smt. Kavita &amp; Shri Sunil Mehra</p>}
      {!isSample && hosts && <p className={styles.smallDetail}>{hosts}</p>}
      <p className={styles.letterDate}>{weddingDateLabel(invitation.weddingDate)}</p>
      <p className={styles.smallDetail}>{invitation.venue}</p>
      <Flourish />
    </section>
  );
}

function Story() {
  return (
    <section className={styles.chapter}>
      <Heading>Our story</Heading>
      <p className={styles.readingText}>
        We met on Holi in Indore. After years of long calls, shared meals and trips home, we get to
        celebrate with both our families beside us.
      </p>
      <ol className={styles.story}>
        {story.map(([date, summary]) => (
          <li key={date}>
            <strong>{date}</strong>
            <span>{summary}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Portraits({ invitation, isSample }: { invitation: BloomInvitation; isSample: boolean }) {
  if (!isSample && !invitation.galleryUrl) return null;
  return (
    <section className={styles.chapter} data-editor-section="extras">
      <Heading>Us, so far</Heading>
      {isSample ? (
        <>
          <ul className={styles.gallery} aria-label="Couple photographs">
            {photoCaptions.map((caption, index) => (
              <li key={caption}>
                <figure>
                  <div className={styles.portraitFrame}>
                    <Image
                      src={art + "portrait-" + (index + 1) + ".webp"}
                      fill
                      sizes="230px"
                      alt={invitation.names.join(" and ") + ", photo " + (index + 1)}
                      className={styles.portrait}
                    />
                  </div>
                  <figcaption>{caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className={styles.galleryHint}>Swipe to see more</p>
        </>
      ) : (
        <a href={invitation.galleryUrl} target="_blank" rel="noreferrer" className={styles.pill}>
          View our photographs <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}

function functionStyle(event: FunctionDetails) {
  const name = event.title.toLowerCase();
  if (/meh[e]?[n]di|henna|मेंहदी|मेहंदी/.test(name))
    return { image: "fn-mehendi.webp", hindi: "मेहंदी", swatches: ["#98ac7c", "#caad92", "#eeeecc"] };
  if (/sangeet|संगीत/.test(name))
    return { image: "fn-sangeet.webp", hindi: "संगीत", swatches: ["#8a597a", "#7c769f", "#e9dcab"] };
  return {
    image: "fn-wedding.webp",
    hindi: /wedding|vivah|विवाह/.test(name) ? "विवाह" : "",
    swatches: ["#d18f7f", "#f2d7a4", "#dad6cd"],
  };
}

function Celebrations({ invitation }: { invitation: BloomInvitation }) {
  return (
    <section className={styles.chapter} data-editor-section="functions">
      <Heading>The celebrations</Heading>
      <ol className={styles.timeline}>
        {invitation.events.map((event, index) => {
          const { image, hindi } = functionStyle(event);
          return (
            <li key={index} className={styles.event}>
              <div className={styles.eventImage}>
                <Image src={art + image} fill sizes="120px" alt="" />
              </div>
              <article className={styles.eventCopy}>
                <time dateTime={event.date + "T" + event.time + ":00+05:30"}>
                  {scheduleDay(event.date)} <span>{scheduleTime(event.date, event.time)}</span>
                </time>
                <h3>{event.title}</h3>
                {hindi && (
                  <p className={styles.hindi} lang="hi">
                    {hindi}
                  </p>
                )}
                {event.location && <p>{event.location}</p>}
                {event.description && <p className={styles.eventNote}>{event.description}</p>}
                {(event.subSchedule?.split("|") ?? [])
                  .filter((line) => line.trim())
                  .map((line, i) => (
                    <p className={styles.eventNote} key={i}>
                      {line.trim()}
                    </p>
                  ))}
                <button
                  type="button"
                  className={styles.textAction}
                  aria-label={"Add " + event.title + " to calendar"}
                  onClick={() =>
                    weddingCalendar(
                      { ...invitation, weddingDate: event.date },
                      {
                        time: event.time,
                        durationMinutes: 180,
                        title: event.title,
                        location: event.location,
                      },
                    )
                  }
                >
                  <CalendarDays size={12} aria-hidden="true" /> Add to calendar
                </button>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Countdown({ event }: { event: FunctionDetails }) {
  const [clock, setClock] = useState<number | null>(null);
  useEffect(() => {
    function tick() {
      setClock(Math.floor(Date.now() / 1000));
    }
    const next = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(next);
      window.clearInterval(interval);
    };
  }, []);
  const time = new Date(event.date + "T" + event.time + ":00+05:30").valueOf() / 1000;
  const remaining = clock === null ? null : Math.max(0, time - clock);
  const units = [
    ["Days", 86_400],
    ["Hours", 3600],
    ["Minutes", 60],
    ["Seconds", 1],
  ] as const;
  return (
    <section className={styles.chapter} data-editor-section="functions">
      <Heading>The celebration begins</Heading>
      <div role="timer" className={styles.countdown} aria-label="Time until the first celebration">
        {units.map(([label, divisor], index) => {
          const count =
            remaining === null
              ? "–"
              : String(Math.floor(remaining / divisor) % [Infinity, 24, 60, 60][index]).padStart(
                  2,
                  "0",
                );
          return (
            <div key={label}>
              <strong>{count}</strong>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <p className={styles.smallDetail}>
        {remaining === 0
          ? "The celebrations have begun."
          : "Until " + event.title + ", on " + longDay.format(new Date(event.date + "T12:00:00Z"))}
      </p>
    </section>
  );
}

function Location({ invitation, isSample }: { invitation: BloomInvitation; isSample: boolean }) {
  const [showMap, setShowMap] = useState(false);
  const query = encodeURIComponent(invitation.venue + ", " + invitation.address);
  const map = invitation.mapUrl || "https://www.google.com/maps/search/?api=1&query=" + query;
  return (
    <section className={styles.chapter} data-editor-section="venue">
      <Heading>Location</Heading>
      <div className={styles.venuePhoto}>
        <Image src={art + "venue.webp"} fill sizes="(max-width: 550px) 90vw, 480px" alt="" />
      </div>
      {isSample && <p className={styles.label}>Udaipur</p>}
      <h3 className={styles.venueName}>{invitation.venue}</h3>
      <p className={styles.smallDetail}>{invitation.address}</p>
      <div className={styles.map}>
        <button
          type="button"
          className={styles.textAction}
          aria-expanded={showMap}
          onClick={() => setShowMap((visible) => !visible)}
        >
          {showMap ? "Hide the map" : "Show the map"}
        </button>
        {showMap && (
          <iframe
            title={"Map for " + invitation.venue}
            src={"https://maps.google.com/maps?output=embed&q=" + query}
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        )}
      </div>
      <a className={styles.pill} href={map} target="_blank" rel="noreferrer">
        <MapPin size={14} aria-hidden="true" /> Open in Google Maps
      </a>
    </section>
  );
}

function Travel() {
  return (
    <section className={styles.chapter}>
      <Heading>Getting there</Heading>
      <ul className={styles.travel}>
        <li>
          <Plane size={18} aria-hidden="true" /> Udaipur Airport is about 40 minutes from the venue.
        </li>
        <li>
          <TrainFront size={18} aria-hidden="true" /> Allow about 20 minutes from Udaipur City
          station.
        </li>
      </ul>
      <h3 className={styles.venueName}>Where to stay</h3>
      <p className={styles.smallDetail}>The Haveli, family wing</p>
      <p className={styles.readingText}>Rooms are held for family from 12 to 15 February.</p>
    </section>
  );
}

function DressCode({ invitation }: { invitation: BloomInvitation }) {
  const outfits = invitation.events.filter((event) => Boolean(event.outfit));
  if (!outfits.length) return null;
  return (
    <section className={styles.chapter} data-editor-section="functions">
      <Heading>Dress code</Heading>
      <div className={styles.dressArt}>
        <Image src={art + "dress.webp"} fill sizes="(max-width: 550px) 85vw, 440px" alt="" />
      </div>
      <p className={styles.smallDetail}>A colour for each function, if you’d like a hint.</p>
      <ul className={styles.outfits}>
        {outfits.map((event, index) => {
          const { hindi, swatches } = functionStyle(event);
          return (
            <li key={index}>
              <div>
                <h3>
                  {event.title} {hindi && <span lang="hi">{hindi}</span>}
                </h3>
                <p>{event.outfit}</p>
              </div>
              <div className={styles.swatches} aria-hidden="true">
                {swatches.map((color) => (
                  <span key={color} style={{ backgroundColor: color }} />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Families({ invitation }: { invitation: BloomInvitation }) {
  const blessings = invitation.family?.blessings.filter(Boolean);
  const hosts = invitation.family?.hosts;
  if (!blessings?.length && !hosts) return null;
  return (
    <section className={styles.chapter} data-editor-section="family">
      <Heading>Our families</Heading>
      {blessings?.length ? (
        <div className={styles.familyGroup}>
          <p className={styles.label}>With the blessings of</p>
          {blessings.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      ) : null}
      {hosts && (
        <div className={styles.familyGroup}>
          <p className={styles.label}>Eager to see you</p>
          {hosts.split("|").map((line, i) => (
            <p key={i}>{line.trim()}</p>
          ))}
        </div>
      )}
    </section>
  );
}

function Song() {
  return (
    <section className={styles.chapter}>
      <Heading>Our song</Heading>
      <div className={styles.song}>
        <Music2 size={25} aria-hidden="true" />
        <p>
          Kasoor <span>Prateek Kuhad</span>
        </p>
        <a
          href="https://open.spotify.com/search/Kasoor%20Prateek%20Kuhad"
          target="_blank"
          rel="noreferrer"
          className={styles.textAction}
        >
          Listen on Spotify <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function SheeshMahalChapters({
  invitation,
  isSample,
}: {
  invitation: BloomInvitation;
  isSample: boolean;
}) {
  return (
    <div className={styles.chapters}>
      <DateChapter invitation={invitation} />
      <Letter invitation={invitation} isSample={isSample} />
      {isSample && <Story />}
      <Portraits invitation={invitation} isSample={isSample} />
      <Celebrations invitation={invitation} />
      <Countdown event={invitation.events[0]} />
      <Location invitation={invitation} isSample={isSample} />
      {isSample && <Travel />}
      <DressCode invitation={invitation} />
      <Families invitation={invitation} />
      {isSample && <Song />}
    </div>
  );
}

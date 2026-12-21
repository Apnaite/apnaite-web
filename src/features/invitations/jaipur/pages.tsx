"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, CalendarPlus, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { weddingDateLabel, weddingCalendar } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import s from "./pages.module.css";

function Leaf({
  id,
  children,
  style,
  section,
}: {
  id: string;
  children: ReactNode;
  style: string;
  section?: "family" | "functions" | "venue";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current!;
    if (!("IntersectionObserver" in window)) {
      node.dataset.shown = "yes";
      return;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.dataset.shown = "yes";
          watcher.disconnect();
        }
      },
      { rootMargin: "0px 0px -12%" },
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);
  return (
    <section id={id} data-editor-section={section} ref={ref} className={s.leaf + " " + style}>
      {children}
    </section>
  );
}
function Bloom() {
  return (
    <svg
      className={s.bloom}
      viewBox="-52 -52 104 104"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".95"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={"rotate(" + 30 * i + ")"}>
          <path d="M0 -10Q-17 -25 0 -46Q17 -25 0 -10M0 -16Q-10 -27 0 -38Q10 -27 0 -16" />
          <circle cx="0" cy="-49" r="1.3" fill="currentColor" />
        </g>
      ))}
      <circle r="9" />
      <circle r="6" fill="currentColor" />
    </svg>
  );
}

function Countdown({ wedding }: { wedding: number }) {
  const [minutes, setMinutes] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMinutes(Math.max(0, Math.ceil((wedding - Date.now()) / 60000)));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, [wedding]);
  if (minutes === 0) return null;
  const remaining = minutes ?? 0;
  return (
    <div className={s.wait}>
      {["Days", "Hours", "Minutes"].map((unit, i) => (
        <span key={unit}>
          <b>
            {minutes === null
              ? "–"
              : String(
                  [Math.floor(remaining / 1440), Math.floor(remaining / 60) % 24, remaining % 60][
                    i
                  ],
                ).padStart(2, "0")}
          </b>
          {unit}
        </span>
      ))}
    </div>
  );
}

const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" });

export function Invitation({ invitation }: { invitation: BloomInvitation }) {
  const { names, family, weddingDate, events } = invitation;
  const date = new Date(weddingDate + "T00:00:00Z");
  const start = new Date(date);
  start.setUTCDate(1);
  const offset = start.getUTCDay();
  start.setUTCMonth(start.getUTCMonth() + 1, 0);
  const days = start.getUTCDate();

  // Use only celebrations included on this guest's invitation. A date
  // without a visible ceremony can still be saved as an all-day event.
  const sameDay = events.filter((event) => event.date === weddingDate);
  const ceremony =
    sameDay.find((event) => /wedding|vivah|phera|nikah/i.test(event.title)) ?? sameDay[0];
  const wedding = Date.parse(weddingDate + "T" + (ceremony?.time ?? "00:00") + ":00+05:30");
  function addToCalendar() {
    weddingCalendar(
      invitation,
      ceremony && {
        title: ceremony.title + " · " + names.join(" & "),
        time: ceremony.time,
        durationMinutes: 180,
        location: ceremony.location || undefined,
      },
    );
  }
  return (
    <>
      <Leaf id="family" style={s.family} section="family">
        <div className={s.paper}>
          <Bloom />
          <p className={s.kicker}>{family?.hosts || "Together with our families"}</p>
          {[0, 1].map((i) => {
            const name = family?.fullNames?.[i] || names[i];
            return (
              <div key={i}>
                {i === 1 && <div className={s.and}>&amp;</div>}
                <h2 data-long={name.length > 17 || undefined}>{name}</h2>
                {family?.blessings[i] && <p>{family.blessings[i]}</p>}
              </div>
            );
          })}
          <div className={s.flourish}>✦</div>
          <p className={s.pledge}>Join us as we celebrate our wedding with the people we love.</p>
        </div>
        <div className={s.gates} aria-hidden="true">
          <i>
            <Bloom />
          </i>
          <i>
            <Bloom />
          </i>
        </div>
      </Leaf>
      <Leaf id="date" style={s.date}>
        <div className={s.rise}>
          <p className={s.kicker}>Save the date</p>
          <h2>
            {monthName.format(date)} <i>{date.getUTCFullYear()}</i>
          </h2>
          <div className={s.calendar} role="img" aria-label={weddingDateLabel(weddingDate)}>
            {"SMTWTFS".split("").map((v, i) => (
              <b key={i}>{v}</b>
            ))}
            {Array.from({ length: offset + days }, (_, i) => (
              <span key={i} className={i === offset + date.getUTCDate() - 1 ? s.day : ""}>
                {i >= offset ? i - offset + 1 : ""}
              </span>
            ))}
          </div>
          <Countdown wedding={wedding} />
          <button onClick={addToCalendar} className={s.cta}>
            <CalendarPlus size={16} />
            Add to calendar
          </button>
        </div>
      </Leaf>
    </>
  );
}
const pictures = [
  { src: "/images/invitation-templates/jaipur/rings.webp", alt: "A ring, a promise" },
  { src: "/images/invitation-templates/jaipur/walk.webp", alt: "An evening in Jaipur" },
];
function Album() {
  const modal = useRef<HTMLDialogElement>(null);
  const [current, select] = useState(0);
  const next = () => select((i) => 1 - i);
  return (
    <Leaf id="keepsakes" style={s.album}>
      <p className={s.kicker}>The two of us</p>
      <h2>
        A little <i>closer</i>
      </h2>
      <div className={s.stack}>
        {pictures.map(({ src, alt }, i) => (
          <button
            key={src}
            onClick={() => {
              select(i);
              modal.current?.showModal();
            }}
            aria-label={"View photo · " + alt}
          >
            <span style={{ backgroundImage: "url(" + src + ")" }}>
              <Maximize2 size={15} />
            </span>
            {alt}
          </button>
        ))}
      </div>
      <dialog
        className={s.photo}
        aria-label="Keepsakes"
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") next();
        }}
      >
        <button className={s.exit} aria-label="Close photo" onClick={() => modal.current?.close()}>
          <X />
        </button>
        <div
          role="img"
          aria-label={pictures[current].alt}
          style={{ backgroundImage: "url(" + pictures[current].src + ")" }}
        />
        <footer>
          <button aria-label="Previous photo" onClick={next}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">{pictures[current].alt}</span>
          <button aria-label="Next photo" onClick={next}>
            <ChevronRight />
          </button>
        </footer>
      </dialog>
    </Leaf>
  );
}

function Attire({ events }: { events: BloomInvitation["events"] }) {
  const looks = new Map<string, BloomInvitation["events"]>();
  for (const event of events) {
    if (event.outfit) looks.set(event.outfit, [...(looks.get(event.outfit) ?? []), event]);
  }
  if (!looks.size) return null;
  return (
    <Leaf id="attire" section="functions" style={s.attire}>
      <p className={s.kicker}>What to wear</p>
      <h2>
        Festive <i>attire</i>
      </h2>
      {[...looks].map(([outfit, group]) => {
        const evening = group.every((event) => event.time >= "18:00");
        const daylight = group.every((event) => event.time < "18:00");
        const hues = evening
          ? ["#192b45", "#85274a", "#c7a051"]
          : ["#f6b264", "#dc806b", "#87a99a"];
        return (
          <div className={s.look} key={outfit}>
            <div className={s.swatch} aria-hidden="true">
              {hues.map((hue) => (
                <i key={hue} style={{ backgroundColor: hue }} />
              ))}
            </div>
            <div>
              <h3>{daylight ? "By day" : evening ? "By night" : "Day & night"}</h3>
              <p className={s.kicker}>{group.map((event) => event.title).join(" · ")}</p>
              <p>{outfit}</p>
            </div>
          </div>
        );
      })}
    </Leaf>
  );
}

export function Memories({ invitation, sample }: { invitation: BloomInvitation; sample: boolean }) {
  const { venue, address, events, mapUrl, galleryUrl } = invitation;
  const directions =
    mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + ", " + address);
  const split = venue.lastIndexOf(" ");
  return (
    <>
      {sample ? (
        <Album />
      ) : (
        galleryUrl && (
          <Leaf id="keepsakes" style={s.album}>
            <div className={s.rise}>
              <Bloom />
              <p className={s.kicker}>Keepsakes</p>
              <h2>
                Our photo <i>album</i>
              </h2>
              <a className={s.cta} href={galleryUrl} target="_blank" rel="noreferrer">
                Open album <ArrowUpRight size={16} />
              </a>
            </div>
          </Leaf>
        )
      )}
      <Attire events={events} />
      <Leaf id="venue" section="venue" style={s.venue}>
        <div className={s.palace} aria-hidden="true" />
        <div className={s.rise}>
          <p className={s.kicker}>Find your way to</p>
          <h2 data-long={venue.length > 24 || undefined}>
            {split === -1 ? (
              venue
            ) : (
              <>
                {venue.slice(0, split)} <i>{venue.slice(split + 1)}</i>
              </>
            )}
          </h2>
          <p>{address}</p>
          <a className={s.cta} href={directions} target="_blank" rel="noreferrer">
            Get directions <ArrowUpRight size={16} />
          </a>
        </div>
      </Leaf>
    </>
  );
}

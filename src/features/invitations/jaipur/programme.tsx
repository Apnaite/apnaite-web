"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import type { BloomInvitation, BloomEvent } from "../bloom/content";
import { scheduleTime, weddingDateLabel } from "../bloom/calendar";
import s from "./programme.module.css";

const paintings = [
  { match: /meh(?:e)?ndi|haldi/i, file: "mehendi", ink: "#15503f", wash: "#e2ead7" },
  { match: /sangeet|dance|music/i, file: "sangeet", ink: "#243862", wash: "#e0e3ee" },
  { match: /wedding|vivah|phera|nikah/i, file: "wedding", ink: "#801b30", wash: "#f6dcd5" },
  { match: /reception|dinner|cocktail/i, file: "reception", ink: "#733717", wash: "#f3dfba" },
];

// A cusped palace arch. The image, gold fillet and inner rule follow the same cut.
const arch =
  "M150 7 C140 21 121 13 107 34 Q79 19 63 52 Q35 51 32 81 Q5 94 17 124 Q6 133 6 151 V293 H294 V151 Q294 133 283 124 Q295 94 268 81 Q265 51 237 52 Q221 19 193 34 C179 13 160 21 150 7Z";

function Miniature({ painting }: { painting: string }) {
  const id = useId();
  return (
    <svg className={s.miniature} viewBox="0 0 300 300" aria-hidden="true">
      <defs>
        <clipPath id={id + "-arch"}>
          <path d={arch} />
        </clipPath>
        <linearGradient id={id + "-leaf"} x1="0" y1="0" x2="1" y2=".5">
          <stop stopColor="#895318" />
          <stop offset=".23" stopColor="#f8d991" />
          <stop offset=".5" stopColor="#9d631f" />
          <stop offset=".76" stopColor="#fff0ad" />
          <stop offset="1" stopColor="#9a5e20" />
        </linearGradient>
      </defs>
      <path d={arch} fill="var(--wash)" stroke="var(--gold)" strokeWidth="9" />
      <path d={arch} fill="none" stroke="var(--paper)" strokeWidth="7" />
      <image href={painting} width="300" height="300" clipPath={`url(#${id}-arch)`} />
      <path d={arch} fill="none" stroke={`url(#${id}-leaf)`} strokeWidth="3.5" />
    </svg>
  );
}

function Lotus() {
  return (
    <svg viewBox="0 0 120 24" className={s.lotus} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".85">
        <path d="M1 14H35l4-2 4 2-4 2-4-2m84 0H85l-4-2-4 2 4 2 4-2" />
        <path d="M60 18Q50 11 60 1Q70 11 60 18ZM60 18Q49 18 49 6Q56 8 60 18Q64 8 71 6Q71 18 60 18ZM60 18Q49 21 45 12Q52 12 60 18Q68 12 75 12Q71 21 60 18Z" />
      </g>
      <path fill="currentColor" d="m60 19 2 2-2 2-2-2Z" />
    </svg>
  );
}

function Leaf({
  event,
  index,
  count,
  venue,
}: {
  event: BloomEvent;
  index: number;
  count: number;
  venue: string;
}) {
  const painting =
    paintings.find((art) => art.match.test(event.title)) ?? paintings[index % paintings.length];
  const location = event.location || venue;
  const schedule = event.subSchedule
    ?.split("|")
    .map((item) => item.trim())
    .filter(Boolean);
  const time = scheduleTime(event.date, event.time).toUpperCase();
  const titleSize =
    event.title.length > 24 ? "small" : event.title.length > 10 ? "medium" : undefined;
  return (
    <article
      className={s.leaf}
      style={
        {
          "--pigment": painting.ink,
          "--wash": painting.wash,
          zIndex: count - index,
        } as CSSProperties
      }
    >
      <div className={s.paper}>
        <p className={s.number}>
          Celebration <span>{String(index + 1).padStart(2, "0")}</span> of{" "}
          {String(count).padStart(2, "0")}
        </p>
        <Miniature painting={"/images/invitation-templates/jaipur/" + painting.file + ".webp"} />
        <div className={s.details}>
          <h3 data-length={titleSize}>{event.title}</h3>
          <time dateTime={event.date + "T" + event.time + ":00+05:30"}>
            {weddingDateLabel(event.date)}
            <span>{time} IST</span>
          </time>
        </div>
        {event.description && <p className={s.note}>{event.description}</p>}
        {!!schedule?.length && <p className={s.agenda}>{schedule.join(" · ")}</p>}
        <div className={s.place}>
          <Lotus />
          <p>{location}</p>
          {location !== venue && <p>{venue}</p>}
        </div>
        {index === 0 && count > 1 && (
          <span className={s.hint} aria-hidden="true">
            Scroll to turn the page
          </span>
        )}
      </div>
    </article>
  );
}

// Each scroll distance has one exact pose. Backtracking, keyboard navigation
// and restoring a scroll position all use the same projection.
function turn(leaf: HTMLElement, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - 0.2) / 0.6));
  if (leaf.style.getPropertyValue("--turn") === String(t)) return;
  const angle = ((1 - (1 - t) ** 1.7) * Math.PI) / 2;
  // The eye is centred on the page, 3.5 page widths away (see .leaf).
  const depth = Math.sin(angle) / 3.5;
  const edge = (Math.cos(angle) - depth / 2) / (1 - depth);
  leaf.style.setProperty("--turn", String(t));
  leaf.style.setProperty("--angle", -angle + "rad");
  leaf.style.setProperty("--edge", 100 * edge + "%");
  leaf.style.setProperty("--shade", String(Math.sin(t * Math.PI)));
  leaf.style.setProperty("--alpha", edge <= 0 ? "0" : "1");
  leaf.style.setProperty("--hit", edge <= 0 ? "none" : "auto");
}

export function Programme({ invitation }: { invitation: BloomInvitation }) {
  const { events, venue } = invitation;
  const programme = useRef<HTMLElement>(null);
  const book = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = programme.current;
    const stage = book.current;
    if (!section || !stage) return;
    const pages = Array.from(stage.querySelectorAll<HTMLElement>("article"));
    const leaves = pages.slice(0, -1);
    if (!leaves.length || !("ResizeObserver" in window) || !("IntersectionObserver" in window))
      return;
    const motion = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 36rem) and (min-width: 18rem)",
    );
    let frame = 0;
    const paint = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - stage.offsetHeight;
      if (travel <= 0) return;
      const progress = (-rect.top * leaves.length) / travel;
      leaves.forEach((leaf, i) => turn(leaf, progress - i));
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && motion.matches) {
          window.addEventListener("scroll", schedule, { passive: true });
          schedule();
        } else {
          window.removeEventListener("scroll", schedule);
        }
      },
      { rootMargin: "100% 0px" },
    );
    // Keep every detail readable when a custom title, schedule, location or
    // larger system font pushes a sheet past the available height.
    const papers = Array.from(stage.querySelectorAll<HTMLElement>("." + s.paper));
    const configure = () => {
      const fits =
        motion.matches && papers.every((paper) => paper.offsetHeight <= window.innerHeight + 1);
      section.toggleAttribute("data-turns", fits);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      if (fits) {
        observer.observe(section);
        paint();
      }
    };
    const resize = new ResizeObserver(configure);
    papers.forEach((paper) => resize.observe(paper));
    window.addEventListener("resize", configure);
    configure();
    motion.addEventListener("change", configure);
    return () => {
      section.removeAttribute("data-turns");
      window.removeEventListener("resize", configure);
      motion.removeEventListener("change", configure);
      window.removeEventListener("scroll", schedule);
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [events.length]);

  return (
    <section
      id="programme"
      data-editor-section="functions"
      aria-label="The celebrations"
      className={s.programme}
      ref={programme}
      style={{ "--turns": events.length - 1 } as CSSProperties}
    >
      <div ref={book} className={s.book}>
        {events.map((event, i) => (
          <Leaf event={event} index={i} key={i} count={events.length} venue={venue} />
        ))}
      </div>
    </section>
  );
}

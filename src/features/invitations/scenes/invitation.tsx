"use client";

import { ArrowDown, CalendarDays, MapPin, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { weddingCalendar, weddingDateLabel, scheduleDay, scheduleTime } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useInvitationDetails } from "../components/use-invitation-details";
import type { Scene } from "./content";
import s from "./scene.module.css";

function Opening({ scene, names }: { scene: Scene; names: string[] }) {
  const night = scene.id === "jashn-noir";
  return (
    <div aria-hidden className={s.effects}>
      {night ? (
        [0, 1, 2, 3].map((i) => (
          <span key={i} className={s.burst}>
            {Array.from({ length: 36 }, (_, n) => (
              <i
                key={n}
                style={
                  {
                    rotate: n * 10 + "deg",
                    "--radius": (n % 3 === 0 ? 12 : n % 2 ? 21 : 18) + "cqw",
                  } as CSSProperties
                }
              />
            ))}
          </span>
        ))
      ) : (
        <>
          <div className={s.left} />
          <div className={s.right} />
          <span className={s.seal}>{names.map((name) => Array.from(name)[0]).join(" · ")}</span>
        </>
      )}
      {/* Deterministic positions keep the preview recording and guest artwork in sync. */}
      {Array.from({ length: 26 }, (_, n) => (
        <i
          key={n}
          className={s.mote}
          style={
            {
              left: ((n * 37) % 100) + "%",
              animationDelay: 0.65 + ((n * 17) % 31) / 10 + "s",
              animationDuration: 3.6 + (n % 4) * 0.6 + "s",
              "--drift": (n % 2 ? -1 : 1) * (6 + (n % 12)) + "cqw",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

// Keep the opening in view during the first swipe, then release normal page scrolling.
function useScrollOpening(holdMs: number) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!holdMs) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    let release: number | undefined;
    let touchY = 0;

    function open(event?: Event) {
      if (reduced.matches) return;
      if (event?.cancelable) event.preventDefault();
      if (started) return;
      started = true;
      setOpened(true);
      release = window.setTimeout(cleanup, holdMs);
    }
    function wheel(e: WheelEvent) {
      if (!e.ctrlKey && e.deltaY > Math.abs(e.deltaX)) open(e);
    }
    function touchStart(e: TouchEvent) {
      touchY = e.touches[0].clientY;
    }
    function swipe(e: TouchEvent) {
      if (e.touches.length === 1 && touchY - e.touches[0].clientY > 6) open(e);
    }
    function key(e: KeyboardEvent) {
      if (
        e.target === document.body &&
        !e.shiftKey &&
        ["ArrowDown", "PageDown", " "].includes(e.key)
      )
        open(e);
    }
    function scroll() {
      if (window.scrollY > 0) open();
    }
    function cleanup() {
      window.clearTimeout(release);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", swipe);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", swipe, { passive: false });
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll);
    return cleanup;
  }, [holdMs]);
  return holdMs > 0 && !opened;
}

export function SceneInvitation({ scene, saved }: { scene: Scene; saved?: BloomInvitation }) {
  const { invitation, isSample, pending, unsupported } = useInvitationDetails(scene.sample, saved);
  const [play, setPlay] = useState(0);
  // The letter starts 350 ms later than the doors. Hold until the last panel clears.
  const holdMs = scene.id === "lotus-dawn" ? 2650 : scene.id === "mor-bagh" ? 2300 : 0;
  const waiting = useScrollOpening(invitation && play === 0 ? holdMs : 0);
  if (!invitation)
    return (
      <main className="grid min-h-svh place-content-center text-center" role="status">
        {pending
          ? "Opening the invitation…"
          : unsupported
            ? "Open this invitation in an up-to-date browser."
            : "Please ask your hosts for the complete invitation link."}
      </main>
    );
  const { names, weddingDate, events, venue, address, family, mapUrl, hostPhone, galleryUrl } =
    invitation;
  const maps =
    mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + ", " + address);
  return (
    <main
      className={s.world}
      data-scene={scene.id}
      style={
        {
          "--art": "url(/images/invitation-templates/scenes/" + scene.id + ".webp)",
        } as CSSProperties
      }
    >
      {isSample && (
        <header className={s.bar}>
          <Link href="/invitations#animated-invitations">All designs</Link>
          <Link href={scene.editor}>Use this design ↗</Link>
        </header>
      )}
      <div className={s.book}>
        <section key={play} className={s.cover} data-waiting={waiting || undefined}>
          {waiting && (
            <span className={s.hint}>
              Scroll to open <ArrowDown size={14} />
            </span>
          )}
          <Opening scene={scene} names={names} />
          <div className={s.copy}>
            <p className={s.label}>The wedding of</p>
            <h1>
              {names.map((name, i) => (
                <span data-long={name.length > 10 || undefined} key={i}>
                  {i === 1 && <em>&amp;</em>}
                  {name}
                </span>
              ))}
            </h1>
            <p className={s.date}>{weddingDateLabel(weddingDate)}</p>
            <p>{venue}</p>
          </div>
          <a href="#celebrations" className={s.down}>
            Celebrations <ArrowDown size={14} />
          </a>
        </section>
        <section className={s.details} id="celebrations">
          {family?.blessings.some(Boolean) && (
            <p>With the blessings of {family.blessings.filter(Boolean).join(" & ")}</p>
          )}
          <p className={s.label}>{family?.hosts}</p>
          <h2>The celebrations</h2>
          {events.map((e, i) => (
            <article key={i}>
              <p className={s.label}>
                {scheduleDay(e.date)} · {scheduleTime(e.date, e.time)} IST
              </p>
              <h3>{e.title}</h3>
              {e.location && <strong>{e.location}</strong>}
              <p>{e.description}</p>
              {e.subSchedule && <p>{e.subSchedule}</p>}
              {e.outfit && <em>Dress · {e.outfit}</em>}
            </article>
          ))}
          <footer>
            <p className={s.label}>The venue</p>
            <h3>{venue}</h3>
            <p>{address}</p>
            <nav>
              <a href={maps} target="_blank" rel="noreferrer">
                <MapPin size={16} /> Directions
              </a>
              <button onClick={() => weddingCalendar(invitation)}>
                <CalendarDays size={16} /> Save the date
              </button>
              {galleryUrl && (
                <a href={galleryUrl} target="_blank" rel="noreferrer">
                  Photo album
                </a>
              )}
              {hostPhone && (
                <a
                  href={
                    "https://wa.me/" +
                    hostPhone +
                    "?text=" +
                    encodeURIComponent(
                      "Hi! I’m replying to the wedding invitation for " + names.join(" & ") + ".",
                    )
                  }
                >
                  RSVP on WhatsApp
                </a>
              )}
            </nav>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "instant" });
                setPlay((v) => v + 1);
              }}
            >
              <RotateCcw size={14} /> Replay invitation
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}

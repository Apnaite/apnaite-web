"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, CalendarPlus, MapPin, Music2, RotateCcw, VolumeX, X } from "lucide-react";

import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import { scheduleTime, weddingCalendar } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useParentMusic } from "../components/editor-preview";
import { useTemplateMusic } from "../components/music-context";
import { useInvitationDetails } from "../components/use-invitation-details";
import { qatraDesign, qatraSample } from "./content";
import { animateLake, art, type Phase } from "./water";
import s from "./qatra.module.css";

const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function eventDate(date: string) {
  return dateLabel.format(new Date(date + "T00:00:00Z"));
}

export function QatraInvitation({ saved }: { saved?: BloomInvitation }) {
  const { invitation, payload, isSample, pending, unsupported } = useInvitationDetails(
    qatraSample,
    saved,
  );
  if (!invitation)
    return (
      <main className={s.page}>
        {pending ? (
          <p role="status">Opening the invitation…</p>
        ) : (
          <p>
            {unsupported
              ? "Open this invitation in an up-to-date browser."
              : "Ask the hosts for the full invitation link."}
          </p>
        )}
      </main>
    );
  return (
    <Qatra
      key={payload ?? "sample"}
      invitation={invitation}
      sample={isSample}
      editing={payload === "preview"}
    />
  );
}

function Flourish() {
  return (
    <svg className={s.flourish} viewBox="0 0 180 26" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".94">
        <path d="M5 16H65m50 0h60M90 21Q81 13 90 2Q99 13 90 21Zm0 0Q76 21 76 8Q87 10 90 21Zm0 0Q104 21 104 8Q93 10 90 21Zm0 0Q77 25 70 14Q81 14 90 21Zm0 0Q103 25 110 14Q99 14 90 21Z" />
      </g>
      <path
        fill="currentColor"
        d="M61 16l4-2.5 4 2.5-4 2.5Zm50 0 4-2.5 4 2.5-4 2.5ZM90 10l1.6 4L90 17l-1.6-3Z"
      />
    </svg>
  );
}

function Qatra({
  invitation,
  sample,
  editing,
}: {
  invitation: BloomInvitation;
  sample: boolean;
  editing: boolean;
}) {
  const {
    names: couple,
    weddingDate,
    venue,
    address,
    family,
    events,
    hostPhone,
    galleryUrl,
  } = invitation;
  const names = couple.join(" & ");
  const location = venue + ", " + address;
  const directions =
    invitation.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location);
  const date = eventDate(weddingDate);
  // Only use celebrations included on this guest's link.
  const ceremony = events.find((event) => event.date === weddingDate);
  const time = ceremony && scheduleTime(ceremony.date, ceremony.time).toUpperCase();
  const { tracks, recommended } = useTemplateMusic(qatraDesign.id);
  const parentMusic = useParentMusic();
  const track =
    editing || parentMusic
      ? undefined
      : tracks.find((item) => item.slug === (invitation.music ?? recommended));
  const [phase, setPhase] = useState<Phase>(editing ? "portrait" : "pool");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lake = useRef<ReturnType<typeof animateLake>>(null);
  const music = useRef<HTMLAudioElement>(null);
  const sound = useRef<HTMLAudioElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const openingRequested = useRef(false);
  const swipeFrom = useRef<number | null>(null);
  const last = phase === "portrait";
  const background = last ? "portrait" : "pool";
  useEffect(() => {
    if (editing || !canvas.current) return;
    const player = animateLake(canvas.current, setPhase);
    lake.current = player;
    let alive = true;
    if (player)
      void player.ready
        .then(() => {
          if (alive) setReady(true);
        })
        .catch(() => {
          if (alive) setFailed(true);
        });
    else {
      setReady(true);
    }
    const song = music.current;
    const effect = sound.current;
    const pause = () => {
      song?.pause();
      effect?.pause();
    };
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pause);
    return () => {
      alive = false;
      player?.destroy();
      lake.current = null;
      pause();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pause);
    };
  }, [editing]);
  function playSong() {
    const song = music.current;
    if (!song) return;
    song.muted = false;
    song.volume = 0.62;
    void song.play().catch(() => {
      if (song.paused) setMuted(true);
    });
  }
  function toggleAudio() {
    if (muted || !started) {
      setMuted(false);
      setStarted(true);
      playSong();
    } else {
      setMuted(true);
      music.current?.pause();
      sound.current?.pause();
    }
  }
  async function begin() {
    if (phase !== "pool" || openingRequested.current) return;
    openingRequested.current = true;
    if (!started) {
      setStarted(true);
      playSong();
    }
    const player = lake.current;
    if (!player) {
      setPhase("portrait");
      return;
    }
    // A guest can scroll before the first petal sheet finishes decoding.
    // Keep that first gesture, but let Skip and Replay cancel the pending opening.
    try {
      await player.ready;
    } catch {
      if (lake.current === player && openingRequested.current) player.reset("portrait");
      return;
    }
    if (lake.current !== player || !openingRequested.current) return;
    if (sound.current && !sound.current.muted) {
      sound.current.currentTime = 0;
      sound.current.volume = 0.74;
      void sound.current.play().catch(() => {});
    }
    player.play();
  }
  function jump(to: "pool" | "portrait") {
    openingRequested.current = false;
    if (lake.current) lake.current.reset(to);
    else setPhase(to);
    if (!started && to === "portrait") {
      setStarted(true);
      playSong();
    }
    sound.current?.pause();
    if (to === "pool" && music.current) {
      music.current.currentTime = 0;
    }
  }
  function onWheel(e: React.WheelEvent) {
    if (!e.ctrlKey && !e.metaKey && e.deltaY > Math.abs(e.deltaX)) begin();
  }
  const musicButton = track && (
    <button
      data-music-control
      onClick={toggleAudio}
      aria-label={!started ? "Play music" : muted ? "Resume music" : "Mute music"}
    >
      {muted ? <VolumeX size={18} /> : <Music2 size={17} />}
      {started && !muted && <span className={s.playing} />}
    </button>
  );
  const displayNames = (
    <>
      {couple[0]} <i>&amp;</i> {couple[1]}
    </>
  );
  return (
    <main
      id="main"
      onWheel={onWheel}
      className={s.page}
      style={{ "--scene": "url(" + art[background] + ")" } as CSSProperties}
    >
      <div
        className={s.stage}
        data-phase={phase}
        data-long={
          names.length > 46
            ? "extra"
            : names.length > 24
              ? "large"
              : names.length > 17
                ? "medium"
                : undefined
        }
        data-editing={editing || undefined}
      >
        {track && (
          <>
            <audio
              ref={music}
              loop
              muted={muted}
              src={track.url}
              onPause={() => setMuted(true)}
              onPlaying={() => setMuted(false)}
              preload="none"
            />
            <audio
              ref={sound}
              muted={muted}
              src="/images/invitation-templates/qatra/open.mp3"
              preload="auto"
            />
          </>
        )}
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
        <div className={s.controls}>
          {last && !editing ? (
            <button onClick={() => jump("pool")} aria-label="Replay opening">
              <RotateCcw size={17} />
            </button>
          ) : (
            <span />
          )}
          {sample && (
            <nav className={s.sample}>
              <Link href={routes.catalogue("sample")}>All designs</Link>
              <Link href={qatraDesign.editor}>Use this design ↗</Link>
            </nav>
          )}
          {musicButton || <span />}
        </div>
        <div className={s.title} aria-hidden={phase !== "pool"}>
          <Flourish />
          <div className={s.label}>The engagement of</div>
          <h1 className={s.names}>{displayNames}</h1>
        </div>
        {(phase === "lotus" || phase === "ripples") && (
          <div className={s.blessing}>
            <Flourish />
            <p>
              Two hearts,
              <br />
              one promise.
            </p>
            <div className={s.label}>
              {invitation === qatraSample ? "Udaipur · Rajasthan" : venue}
            </div>
          </div>
        )}
        {phase === "pool" && (
          <button
            data-open-invitation
            className={s.gesture}
            aria-label="Tap the drop"
            aria-describedby="qatra-gestures"
            aria-busy={!ready && !failed}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              swipeFrom.current = e.clientY;
            }}
            onPointerCancel={() => {
              swipeFrom.current = null;
            }}
            onPointerUp={(e) => {
              if (!e.isPrimary || swipeFrom.current === null) return;
              const distance = swipeFrom.current - e.clientY;
              swipeFrom.current = null;
              if (distance > 35) begin();
            }}
            onClick={begin}
          >
            <span className={s.prompt}>
              <svg
                className={s.drip}
                viewBox="0 0 20 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <path d="M10 2C9 7 3 11 3 16a7 7 0 1 0 14 0C17 11 11 7 10 2Z" />
                <path d="M6.5 16c0 2 1.1 3 2.3 3.4" />
              </svg>
              {failed
                ? "Tap to see the invitation"
                : ready
                  ? "Scroll or tap the drop"
                  : "Preparing your invitation…"}
            </span>
          </button>
        )}
        {!last && phase !== "petals" && (
          <button data-open-invitation className={s.skip} onClick={() => jump("portrait")}>
            Skip opening <ArrowRight size={13} />
          </button>
        )}
        {(phase === "petals" || last) && (
          <div className={s.invite} data-editor-section="cover">
            <div className={s.label}>Join us for our engagement</div>
            <div className={s.names}>{displayNames}</div>
            <div className={s.when}>
              {date}
              {time && (
                <>
                  <span>✦</span>
                  {time}
                </>
              )}
            </div>
            <div className={s.where}>
              {venue}
              {invitation === qatraSample && ", Udaipur"}
            </div>
            <button className={s.cta} onClick={() => dialog.current?.showModal()}>
              Celebration details <ArrowRight size={16} strokeWidth={1.6} />
            </button>
          </div>
        )}
        <span id="qatra-gestures" className={s.sr}>
          Scroll, tap or swipe up to open the invitation.
        </span>
        <div className={s.sr} aria-live="polite">
          {last ? date + ", " + location : ""}
        </div>
        <dialog
          ref={dialog}
          className={s.dialog}
          aria-labelledby="qatra-title"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current?.close();
          }}
        >
          <section>
            <div className={s.tools}>
              {musicButton || <span />}
              <button aria-label="Close details" onClick={() => dialog.current?.close()}>
                <X size={19} />
              </button>
            </div>
            <Flourish />
            <h2 id="qatra-title">Our engagement</h2>
            <div data-editor-section="family">
              {family?.hosts && <p>{family.hosts}</p>}
              {family?.blessings.map((text, i) => text && <p key={i}>{text}</p>)}
            </div>
            <div data-editor-section="functions">
              {events.map((event, i) => (
                <div key={event.id ?? i}>
                  <div className={s.label}>
                    {eventDate(event.date)} · {scheduleTime(event.date, event.time)} IST
                  </div>
                  <h3>{event.title}</h3>
                  {event.location && <p>{event.location}</p>}
                  {event.description && <p>{event.description}</p>}
                  {event.outfit && <p>Dress code · {event.outfit}</p>}
                  {event.subSchedule && <p>{event.subSchedule}</p>}
                </div>
              ))}
            </div>
            <div data-editor-section="venue">
              <div className={s.label}>The venue</div>
              <h3>{venue}</h3>
              <p>{address}</p>
            </div>
            <div className={s.links} data-editor-section="extras">
              <a href={directions} target="_blank" rel="noreferrer">
                <MapPin size={16} />
                Directions
              </a>
              <button
                onClick={() => {
                  const start = ceremony ?? events[0];
                  weddingCalendar(
                    { ...invitation, weddingDate: start.date },
                    {
                      time: start.time,
                      filename: "engagement.ics",
                      durationMinutes: 120,
                      title: start.title + " · " + names,
                      location: start.location || location,
                    },
                  );
                }}
              >
                <CalendarPlus size={16} />
                Save the date
              </button>
              {hostPhone && (
                <a
                  href={
                    "https://wa.me/" +
                    hostPhone +
                    "?text=" +
                    encodeURIComponent(
                      "Hi! I’m replying to the engagement invitation for " + names + ".",
                    )
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  RSVP on WhatsApp
                </a>
              )}
              {galleryUrl && (
                <a href={galleryUrl} target="_blank" rel="noreferrer">
                  Photo album
                </a>
              )}
            </div>
            <div className={s.signature}>{names}</div>
          </section>
        </dialog>
      </div>
    </main>
  );
}

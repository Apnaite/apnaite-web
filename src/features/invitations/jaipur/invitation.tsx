"use client";

import { useState, useEffect, useRef, useCallback, type CSSProperties } from "react";
import { ArrowDown, ChevronRight, Menu, Music2, VolumeX, RotateCcw, X } from "lucide-react";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import type { BloomInvitation } from "../bloom/content";
import { useIsInvitationFrame } from "../components/editor-preview";
import { useTemplateMusic } from "../components/music-context";
import { useInvitationDetails } from "../components/use-invitation-details";
import { PalaceJourney } from "../scenes/palace-journey";
import { jaipurSample, type JaipurDesign } from "./content";
import { coverDetails } from "./cover";
import Camera from "./camera";
import Watch from "./watch";
import Indigo from "./indigo";
import { NeelJourney } from "./pages";
import s from "./invitation.module.css";

const palaceChapters = [
  ["welcome", "The invitation"],
  ["date", "Save the date"],
  ["story", "Our story"],
  ["functions", "Celebrations"],
  ["album", "Keepsakes"],
  ["venue", "The venue"],
  ["reply", "RSVP"],
  ["wishes", "Guestbook"],
  ["photos", "Share photos"],
  ["contact", "Contact the hosts"],
  ["finale", "With love"],
] as const;

function palaceSection(id: string) {
  return document.querySelector<HTMLElement>(
    id === "functions"
      ? '#journey section[data-editor-section~="functions"]'
      : '#journey section[data-act="' + id + '"]',
  );
}

function Inscription() {
  return (
    <svg
      className={s.inscription}
      viewBox="0 0 186 28"
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
      aria-hidden="true"
    >
      <path d="M4 15H58q12-13 25 1t20 0q13-14 25-1h54M60 15q10-4 17 4q-11 1-17-4Zm66 0q-10-4-17 4q11 1 17-4Z" />
      <path d="M93 21Q83 13 93 1Q103 13 93 21ZM92 21Q80 19 80 7Q91 9 92 21ZM94 21Q106 19 106 7Q95 9 94 21Z" />
      <path fill="currentColor" d="M93 22l2 2-2 2-2-2zM2 13l2 2-2 2-2-2zm182 0 2 2-2 2-2-2z" />
    </svg>
  );
}

function Atmosphere({ petals }: { petals: boolean }) {
  return (
    <div className={s.air} aria-hidden="true">
      {Array.from({ length: 23 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37 + 4) % 100) + "%",
            top: ((i * 41 + 8) % 89) + 4 + "%",
            animationDelay: -i * 1.15 + "s",
            animationDuration: 6 + (i % 6) + "s",
          }}
        />
      ))}
      {petals &&
        Array.from({ length: 21 }, (_, i) => (
          <b
            key={i}
            style={
              {
                left: ((i * 47) % 116) - 5 + "%",
                animationDelay: i * 0.18 + "s",
                animationDuration: 4.8 + (i % 6) * 0.49 + "s",
                "--s": 0.33 + (i % 5) * 0.22,
                "--x": (i % 2 ? 1 : -1) * (6 + (i % 8) * 2) + "cqw",
              } as CSSProperties
            }
          />
        ))}
    </div>
  );
}

type Phase = "closed" | "opening" | "revealing" | "open";
const openings = { aks: null, waqt: Watch, "first-print": Camera, neel: Indigo };
export function JaipurInvitation({
  design,
  saved,
  previewNav,
}: {
  design: JaipurDesign;
  saved?: BloomInvitation;
  previewNav?: React.ReactNode;
}) {
  const { invitation, payload, isSample, pending, unsupported } = useInvitationDetails(
    jaipurSample,
    saved,
  );
  if (!invitation)
    return (
      <main className={s.status}>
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
    <InvitationBook
      key={design.id + ":" + (payload ?? "sample")}
      design={design}
      invitation={invitation}
      sample={isSample}
      previewNav={previewNav}
      editing={payload === "preview"}
    />
  );
}

function InvitationBook({
  design,
  invitation,
  sample,
  editing,
  previewNav,
}: {
  design: JaipurDesign;
  invitation: BloomInvitation;
  sample: boolean;
  editing: boolean;
  previewNav?: React.ReactNode;
}) {
  const Opening = openings[design.id];
  const { tracks, recommended } = useTemplateMusic(design.id);
  const framed = useIsInvitationFrame();
  const track =
    editing || framed
      ? undefined
      : tracks.find((t) => t.slug === (invitation.music ?? recommended));
  const cover = coverDetails(invitation, sample);
  const [visible, setLinks] = useState<readonly (typeof palaceChapters)[number][]>([]);
  const [phase, change] = useState<Phase>(editing ? "open" : "closed");
  const [started, setStarted] = useState(false);
  const [mute, muteMusic] = useState(false);
  const film = useRef<HTMLVideoElement>(null),
    music = useRef<HTMLAudioElement>(null),
    chime = useRef<HTMLAudioElement>(null);
  const index = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [signatureReady, setSignatureReady] = useState(editing);
  const finger = useRef<number | null>(null);
  const requested = useRef(false);
  const complete = phase === "open";
  const showing = phase === "revealing" || complete;
  const locked = !complete || (design.id === "aks" && !signatureReady);
  function playMusic() {
    const audio = music.current;
    if (!audio) return;
    audio.volume = 0.6;
    void audio.play().catch((e) => {
      if (e.name !== "AbortError") muteMusic(true);
    });
  }
  function toggle() {
    if (music.current?.paused) {
      muteMusic(false);
      playMusic();
      return;
    }
    muteMusic(true);
    music.current?.pause();
    chime.current?.pause();
  }
  const finish = useCallback(() => {
    film.current?.pause();
    chime.current?.pause();
    change("open");
  }, []);
  const open = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    const video = film.current;
    if (!mute) playMusic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    if (Opening) {
      const fx = chime.current;
      if (!mute && fx) {
        fx.volume = 0.53;
        void fx.play().catch(() => {});
      }
      change("opening");
      return;
    }
    if (!video || video.error) {
      finish();
      return;
    }
    change("opening");
    // Keep play inside the guest's original input event, including during buffering.
    void video.play().catch((e) => {
      if (e.name !== "AbortError" && requested.current) finish();
    });
  }, [mute, finish, Opening]);

  function skip() {
    if (!requested.current && !mute) playMusic();
    requested.current = true;
    setSignatureReady(true);
    finish();
  }

  // The Aks inscription starts partway through the film and can outlast it.
  // Wait for its actual fade rather than estimating the remaining video time.
  useEffect(() => {
    if (!complete || !locked) return;
    const reveal = hero.current?.querySelector("." + s.reveal);
    let active = true;
    Promise.allSettled((reveal?.getAnimations() ?? []).map((animation) => animation.finished)).then(
      () => {
        if (active) setSignatureReady(true);
      },
    );
    return () => {
      active = false;
    };
  }, [complete, locked]);

  useEffect(() => {
    if (editing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function showStill() {
      if (reduced.matches) {
        requested.current = true;
        setSignatureReady(true);
        finish();
      }
    }
    const id = requestAnimationFrame(showStill);
    reduced.addEventListener("change", showStill);
    return () => {
      cancelAnimationFrame(id);
      reduced.removeEventListener("change", showStill);
    };
  }, [editing, finish]);

  useEffect(() => {
    const stage = hero.current;
    if (!stage || locked) return;
    const observer = new IntersectionObserver(([entry]) => {
      stage.toggleAttribute("data-resting", !entry.isIntersecting);
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      stage.removeAttribute("data-resting");
    };
  }, [locked]);

  function replay() {
    index.current?.close();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (editing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = film.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    if (chime.current) {
      chime.current.pause();
      chime.current.currentTime = 0;
    }
    if (music.current) {
      music.current.pause();
      music.current.currentTime = 0;
    }
    requested.current = false;
    setSignatureReady(false);
    open();
  }
  useEffect(() => {
    if (phase !== "closed") return;
    function wheel(e: WheelEvent) {
      if (!e.ctrlKey && !e.metaKey && e.deltaY > Math.abs(e.deltaX)) open();
    }
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (e.key === " " && (e.target as Element)?.closest?.("button")) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [phase, open]);

  useEffect(() => {
    if (phase !== "opening" && phase !== "revealing") return;
    const watchdog = window.setTimeout(finish, 17500);
    return () => window.clearTimeout(watchdog);
  }, [phase, finish]);
  useEffect(() => {
    const bg = music.current,
      fx = chime.current;
    const quiet = () => {
      if (bg && !bg.paused) muteMusic(true);
      bg?.pause();
      fx?.pause();
    };
    const hide = () => {
      if (document.hidden) quiet();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", quiet);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", quiet);
      bg?.pause();
      fx?.pause();
    };
  }, [track?.url]);

  function openMenu() {
    // Only list the chapters included on this guest's invitation.
    setLinks(palaceChapters.filter(([id]) => palaceSection(id)?.offsetHeight));
    index.current?.showModal();
  }

  function go(id: string) {
    index.current?.close();
    const target = palaceSection(id);
    target?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <main
      className={s.page}
      data-sample-frame={(framed && sample) || undefined}
      data-phase={phase}
      data-design={design.id}
      data-editing={editing || undefined}
      id="main"
    >
      {track && (
        <>
          <audio
            src={track.url}
            ref={music}
            loop
            preload="none"
            onPlaying={() => setStarted(true)}
            onPause={() => setStarted(false)}
          />
          <audio
            src={"/images/invitation-templates/jaipur/" + design.cue + ".mp3"}
            ref={chime}
            preload="auto"
          />
        </>
      )}
      {!editing && (
        <div className={s.rail}>
          {complete && !locked ? (
            <button aria-label="Invitation menu" onClick={openMenu}>
              <Menu size={19} />
            </button>
          ) : (
            <span />
          )}
          {sample && !framed && (
            <nav className={s.sample}>
              {previewNav ?? (
                <>
                  <Link href={routes.catalogue("sample")}>All designs</Link>
                  <Link href={design.editor}>Use this design ↗</Link>
                </>
              )}
            </nav>
          )}
          {track ? (
            <button
              data-music-control
              onClick={toggle}
              aria-label={!started ? "Play music" : "Mute music"}
            >
              {mute ? <VolumeX size={17} /> : <Music2 size={17} />}
            </button>
          ) : (
            <span />
          )}
        </div>
      )}
      <div className={s.column}>
        <section
          className={s.hero}
          ref={hero}
          data-locked={locked || undefined}
          data-waiting={phase === "closed" || undefined}
          data-editor-section="cover"
          aria-label={"The wedding of " + invitation.names.join(" and ")}
          style={
            {
              "--pair":
                Math.max(
                  4.1,
                  Math.min(15.5, 220 / (cover.first.length + cover.second.length + 2)),
                ) + "cqw",
              "--single":
                Math.max(
                  4,
                  Math.min(14.8, 119 / Math.max(cover.first.length, cover.second.length)),
                ) + "cqw",
            } as CSSProperties
          }
        >
          {Opening ? (
            <Opening cover={cover} phase={phase === "revealing" ? "open" : phase} onDone={finish} />
          ) : (
            <>
              {!editing && (
                <video
                  className={s.film}
                  poster="/images/invitation-templates/jaipur/cover.webp"
                  ref={film}
                  preload="auto"
                  playsInline
                  muted
                  aria-hidden="true"
                  disablePictureInPicture
                  onPlaying={() => {
                    const fx = chime.current;
                    if (
                      !mute &&
                      fx &&
                      film.current &&
                      film.current.currentTime < 0.18 &&
                      fx.paused
                    ) {
                      fx.volume = 0.53;
                      void fx.play().catch(() => {});
                    }
                  }}
                  onTimeUpdate={(e) => {
                    if (phase === "opening" && e.currentTarget.currentTime >= 5.32)
                      change("revealing");
                  }}
                  onEnded={finish}
                  onError={() => {
                    if (requested.current) finish();
                  }}
                  src="/images/invitation-templates/jaipur/casket.mp4"
                />
              )}
              {complete && <div className={s.portrait} />}
              <Atmosphere petals={showing && !editing} />
              <header className={s.names} aria-hidden={phase !== "closed"}>
                <Inscription />
                <p className={s.overline}>The wedding of</p>
                <h1>
                  {cover.first} <i>&amp;</i> {cover.second}
                </h1>
                <p className={s.detail}>
                  {cover.date} <span>✦</span> {cover.place}
                </p>
              </header>
            </>
          )}
          {phase === "closed" && (
            <button
              data-open-invitation
              className={s.seal}
              onClick={open}
              aria-label={design.gesture}
              onPointerDown={(e) => {
                if (e.isPrimary && e.button === 0) {
                  finger.current = e.clientY;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }
              }}
              onPointerMove={(e) => {
                if (e.isPrimary && finger.current !== null && finger.current - e.clientY > 23) {
                  finger.current = null;
                  open();
                }
              }}
              onPointerUp={() => {
                finger.current = null;
              }}
              onPointerCancel={() => {
                finger.current = null;
              }}
            >
              {!Opening && (
                <>
                  <span className={s.glint} />
                  <span className={s.cue}>
                    Tap the jewel or scroll
                    <span>
                      <ArrowDown size={17} strokeWidth={1.2} />
                    </span>
                  </span>
                </>
              )}
            </button>
          )}
          {locked && (
            <button data-open-invitation className={s.skip} onClick={skip}>
              Skip opening <ChevronRight size={14} />
            </button>
          )}
          {complete && Opening && (
            <button className={s.next} onClick={() => go("welcome")}>
              The invitation <ArrowDown size={16} />
            </button>
          )}
          {showing && !Opening && (
            <div className={s.reveal} aria-live="polite">
              <Inscription />
              <p className={s.overline}>Together with our families</p>
              <h1 data-couple="" className={s.signature}>
                {cover.first} <i>&amp;</i> {cover.second}
              </h1>
              <p className={s.detail}>
                {cover.date} <span>✦</span> {cover.place}
              </p>
              <button disabled={locked} onClick={() => go("welcome")}>
                The invitation <ArrowDown size={16} />
              </button>
            </div>
          )}
          {complete && !locked && !editing && (
            <button className={s.again} aria-label="Replay opening" onClick={replay}>
              <RotateCcw size={17} />
            </button>
          )}
        </section>
      </div>
      <div hidden={locked}>
        {design.id === "neel" ? (
          <NeelJourney invitation={invitation} sample={sample} replay={replay} />
        ) : (
          <PalaceJourney
            design={design.id}
            invitation={invitation}
            sample={sample}
            replay={replay}
          />
        )}
      </div>
      <dialog
        ref={index}
        className={s.menu}
        aria-label="Invitation chapters"
        onClick={(e) => {
          if (e.target === index.current) index.current.close();
        }}
      >
        <nav>
          <button
            className={s.close}
            aria-label="Close menu"
            onClick={() => index.current?.close()}
          >
            <X size={20} />
          </button>
          <Inscription />
          {visible.map(([id, name], i) => (
            <button className={s.chapter} key={id} onClick={() => go(id)}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {name}
              <ChevronRight size={15} />
            </button>
          ))}
          <button className={s.replay} onClick={replay}>
            <RotateCcw size={14} /> Replay opening
          </button>
        </nav>
      </dialog>
    </main>
  );
}

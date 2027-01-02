"use client";

import { ArrowUpRight, ChevronDown, Pause, Play } from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { routes } from "@/config/routes";

import type { BloomInvitation } from "../bloom/content";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useScrollOpening } from "../components/use-scroll-opening";
import { useIsEditorPreview, useIsInvitationFrame } from "../components/editor-preview";
import { PalaceJourney } from "../scenes/palace-journey";
import { sheeshMahalDesign, sheeshMahalSample } from "./content";
import styles from "./invitation.module.css";

const art = sheeshMahalDesign.images;
const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeMotion(change: () => void) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

function readReducedMotion() {
  return window.matchMedia(motionPreference).matches;
}

function nextChapter() {
  document.getElementById("journey")?.scrollIntoView({
    behavior: window.matchMedia(motionPreference).matches ? "instant" : "smooth",
  });
}

function LampInvitation({
  invitation,
  isSample,
}: {
  invitation: BloomInvitation;
  isSample: boolean;
}) {
  const reduced = useSyncExternalStore(subscribeMotion, readReducedMotion, () => false);
  const editing = useIsEditorPreview();
  const [phase, setPhase] = useState<"idle" | "playing" | "names" | "complete">("idle");
  const [paused, setPaused] = useState(false);
  const waiting = useScrollOpening(!reduced && phase === "idle" ? 1200 : 0);
  const lit = reduced || phase === "names" || phase === "complete";
  const locked = !editing && !reduced && phase !== "complete";
  const openingVideo = useRef<HTMLVideoElement>(null);
  const loopVideo = useRef<HTMLVideoElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const city = isSample ? "Udaipur" : invitation.venue;

  useEffect(() => {
    if (waiting || reduced || (lit && paused)) return;
    const player = lit ? loopVideo.current : openingVideo.current;
    if (!player) return;

    // Let a failed video fall back to its painted last frame. A pause from
    // leaving the cover must not be mistaken for a decoder failure.
    let active = true;
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden) {
        player.pause();
        return;
      }
      void player.play().catch((error) => {
        if (!active || !visible || document.hidden || error.name === "AbortError") return;
        if (lit) setPaused(true);
        else setPhase("names");
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      player.pause();
    };
  }, [waiting, lit, paused, reduced]);

  useEffect(() => {
    if (phase === "complete" || (!reduced && phase !== "names")) return;
    // Wait for the actual inscription, including a late start on slow devices.
    // No animation is scheduled for reduced motion.
    let current = true;
    const animations = names.current?.getAnimations() ?? [];
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) setPhase("complete");
    });
    return () => {
      current = false;
    };
  }, [phase, reduced]);

  function replay() {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!reduced) setPhase("playing");
  }

  return (
    <>
      <section
        className={styles.opening}
        aria-label="Wedding invitation"
        data-lit={lit}
        data-arriving={phase === "names" || undefined}
        data-locked={locked || undefined}
        data-waiting={waiting || undefined}
        data-editor-section="cover"
      >
        <Image
          className={styles.scene}
          src={art + (lit ? "/opening-last.webp" : "/closed.webp")}
          alt=""
          fill
          sizes="(max-width: 610px) 100vw, 580px"
          loading="eager"
        />
        {!lit && (
          <video
            className={styles.scene}
            ref={openingVideo}
            src={art + "/opening.mp4"}
            poster={art + "/opening-first.webp"}
            preload="auto"
            style={{ opacity: waiting ? 0 : 1 }}
            onEnded={() => setPhase("names")}
            onError={() => {
              if (!waiting) setPhase("names");
            }}
            muted
            playsInline
            aria-hidden
          />
        )}
        {lit && !reduced && (
          <video
            className={styles.scene}
            ref={loopVideo}
            src={art + "/loop.mp4"}
            poster={art + "/opening-last.webp"}
            loop
            muted
            playsInline
            aria-hidden
          />
        )}

        {waiting && (
          <>
            <div className={styles.greeting}>
              <p>You’re invited</p>
              <span>{isSample ? "To a wedding in Udaipur" : "To a wedding"}</span>
            </div>
            <button
              className={styles.lightHint}
              data-open-invitation
              type="button"
              onClick={() => setPhase("playing")}
            >
              <span>Tap or scroll to light the lamp</span>
            </button>
          </>
        )}

        {locked && (
          <button
            className={styles.skip}
            type="button"
            data-open-invitation
            onClick={() => setPhase("complete")}
          >
            Skip opening
          </button>
        )}
        <div className={styles.names} ref={names} inert={!lit}>
          <p>Welcome to the wedding of</p>
          <h1>
            <span>{invitation.names[0]}</span>
            <em>&amp;</em>
            <span>{invitation.names[1]}</span>
          </h1>
          <Image
            src={art + "/divider.webp"}
            className={styles.divider}
            width={100}
            height={20}
            alt=""
          />
          <p className={styles.place}>{city}</p>
        </div>

        {lit && !locked && (
          <>
            <button type="button" className={styles.scroll} onClick={nextChapter}>
              <span>Scroll down</span>
              <ChevronDown size={15} aria-hidden />
            </button>
            {!reduced && (
              <button
                type="button"
                className={styles.motion}
                onClick={() => setPaused((value) => !value)}
                aria-label={
                  paused ? "Play the mirror hall animation" : "Pause the mirror hall animation"
                }
              >
                {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
              </button>
            )}
          </>
        )}
      </section>
      <div hidden={locked}>
        <PalaceJourney design="sheesh" invitation={invitation} sample={isSample} replay={replay} />
      </div>
    </>
  );
}

export function SheeshMahalInvitation({
  saved,
  previewNav,
}: { saved?: BloomInvitation; previewNav?: React.ReactNode } = {}) {
  const framed = useIsInvitationFrame();
  const { payload, invitation, isSample, pending, unsupported } = useInvitationDetails(
    sheeshMahalSample,
    saved,
  );
  if (pending) {
    return (
      <main className={styles.message}>
        <p role="status">Opening the invitation…</p>
      </main>
    );
  }
  if (!invitation) {
    return (
      <main className={styles.message}>
        <h1>
          {unsupported
            ? "Open this invitation in another browser"
            : "This invitation link is incomplete"}
        </h1>
        <p>
          {unsupported
            ? "Copy the link into an up-to-date browser."
            : "Ask the hosts to send you the full link."}
        </p>
        <Link href={sheeshMahalDesign.guest}>View the sample</Link>
      </main>
    );
  }

  return (
    <main key={payload ?? "sample"} className={styles.page}>
      <div className={styles.invitation}>
        <InvitationMusic
          design={sheeshMahalDesign.id}
          choice={invitation.music}
          sample={isSample}
        />
        {isSample && !framed && (
          <header className={styles.toolbar}>
            {previewNav ?? (
              <>
                <Link href={routes.invitations}>All designs</Link>
                <Link href={sheeshMahalDesign.editor}>
                  Use this design <ArrowUpRight size={14} aria-hidden />
                </Link>
              </>
            )}
          </header>
        )}
        <LampInvitation invitation={invitation} isSample={isSample} />
      </div>
    </main>
  );
}

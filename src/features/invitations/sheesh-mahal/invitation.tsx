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
import { SheeshMahalChapters } from "./chapters";
import { sheeshMahalDesign, sheeshMahalSample } from "./content";
import styles from "./invitation.module.css";
import { SheeshMahalRsvp } from "./rsvp";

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
  document.getElementById("paper")?.scrollIntoView({
    behavior: window.matchMedia(motionPreference).matches ? "instant" : "smooth",
  });
}

function LampOpening({ invitation, isSample }: { invitation: BloomInvitation; isSample: boolean }) {
  const reduced = useSyncExternalStore(subscribeMotion, readReducedMotion, () => false);
  const open = !useScrollOpening(reduced ? 0 : 1200);
  const openingVideo = useRef<HTMLVideoElement>(null);
  const loopVideo = useRef<HTMLVideoElement>(null);
  const [lit, setLit] = useState(false);
  const [paused, setPaused] = useState(false);
  const city = isSample ? "Udaipur" : invitation.venue;

  useEffect(() => {
    if (!open || lit) return;
    if (reduced) {
      const frame = requestAnimationFrame(() => setLit(true));
      return () => cancelAnimationFrame(frame);
    }

    const player = openingVideo.current;
    if (!player) return;
    if (player.error) {
      const frame = requestAnimationFrame(() => setLit(true));
      return () => cancelAnimationFrame(frame);
    }
    let active = true;
    void player.play().catch(() => {
      if (active) setLit(true);
    });
    return () => {
      active = false;
      player.pause();
    };
  }, [open, lit, reduced]);

  function toggleMotion() {
    const player = loopVideo.current;
    if (!player) return;
    if (player.paused) {
      void player
        .play()
        .then(() => setPaused(false))
        .catch(() => setPaused(true));
    } else {
      player.pause();
      setPaused(true);
    }
  }

  return (
    <section
      className={styles.opening}
      aria-label="Wedding invitation"
      data-lit={lit}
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
      {!lit && !reduced && (
        <video
          className={styles.scene}
          ref={openingVideo}
          src={art + "/opening.mp4"}
          poster={art + "/opening-first.webp"}
          preload="auto"
          style={{ opacity: open ? 1 : 0 }}
          onEnded={() => setLit(true)}
          onError={() => {
            if (open) setLit(true);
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
          autoPlay
          loop
          muted
          playsInline
          aria-hidden
        />
      )}

      {!open && (
        <>
          <div className={styles.greeting}>
            <p>You’re invited</p>
            <span>{isSample ? "To a wedding in Udaipur" : "To a wedding"}</span>
          </div>
          <p className={styles.lightHint}>Scroll to light the lamp</p>
        </>
      )}

      <div className={styles.names} inert={!lit}>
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

      {lit && (
        <>
          <button type="button" className={styles.scroll} onClick={nextChapter}>
            <span>Scroll down</span>
            <ChevronDown size={15} aria-hidden />
          </button>
          {!reduced && (
            <button
              type="button"
              className={styles.motion}
              onClick={toggleMotion}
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
  );
}

export function SheeshMahalInvitation({ saved }: { saved?: BloomInvitation } = {}) {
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
        {isSample && (
          <header className={styles.toolbar}>
            <Link href={routes.invitations}>All designs</Link>
            <Link href={sheeshMahalDesign.editor}>
              Use this design <ArrowUpRight size={14} aria-hidden />
            </Link>
          </header>
        )}
        <LampOpening invitation={invitation} isSample={isSample} />
        <SheeshMahalChapters invitation={invitation} isSample={isSample} />
        <SheeshMahalRsvp invitation={invitation} isSample={isSample} />
      </div>
    </main>
  );
}

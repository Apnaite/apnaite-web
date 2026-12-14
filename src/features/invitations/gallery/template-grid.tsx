"use client";

import { ArrowUpRight, Play, Square } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, type CSSProperties, useRef, useState } from "react";

import type { CardDesign } from "../two-page/content";
import { CardCover } from "../two-page/cover";
import type { InvitationTemplate } from "./content";
import styles from "./template-grid.module.css";

type Design = InvitationTemplate | CardDesign;

const AUTO_ADVANCE_MS = 5200;
const SIDE_CARDS = 2;

function wrap(index: number, length: number) {
  return ((index % length) + length) % length;
}

export function TemplateGrid({
  templates,
  scrollPreviewId,
}: {
  templates: readonly Design[];
  scrollPreviewId?: InvitationTemplate["id"];
}) {
  const track = useRef<HTMLUListElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const count = templates.length;
  // The first indicator always corresponds to the opening design.
  const startIndex = templates.findIndex(({ id }) => id === scrollPreviewId);
  const designs =
    startIndex > 0
      ? [...templates.slice(startIndex), ...templates.slice(0, startIndex)]
      : templates;
  // Extra copies let cards wrap behind the visible fan without moving the active video.
  const cards = [...designs, ...designs, ...designs];
  const [center, setCenter] = useState(count);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [overGallery, setOverGallery] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [manual, setManual] = useState<number | null>(null);
  const [finished, setFinished] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const front = hovered ?? center;
  const current = designs[center % count];
  const animated = current && "video" in current;
  const playing =
    animated && visible && !stopped && finished !== front && (!reducedMotion || manual === front);
  const canAdvance = animated && desktop && !reducedMotion && !browsing && !stopped;
  const advanceDelay = animated ? (current.previewHoldMs ?? AUTO_ADVANCE_MS) : 0;

  const move = useCallback(
    (delta: number) => {
      setCenter((index) => wrap(index + delta, cards.length));
      setFinished(null);
      setHovered(null);
      setManual(null);
      setMessage("");
    },
    [cards.length],
  );

  useEffect(() => {
    const list = track.current;
    if (!list) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const preferences = () => {
      setReducedMotion(motion.matches);
      setDesktop(pointer.matches);
      setManual(null);
    };
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.2;
        updateVisibility();
      },
      { threshold: 0.2 },
    );

    observer.observe(list);
    preferences();
    motion.addEventListener("change", preferences);
    pointer.addEventListener("change", preferences);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", preferences);
      pointer.removeEventListener("change", preferences);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  // Only the foremost card owns a video. Blocked autoplay falls back to the play button.
  useEffect(() => {
    const clip = video.current;
    if (!playing || !clip) return;
    let disposed = false;
    void clip.play().catch(() => {
      if (!disposed) setFinished(front);
    });
    return () => {
      disposed = true;
      clip.pause();
    };
  }, [playing, front]);

  // Touch users control the row themselves. Hover pauses rotation and selecting a
  // design keeps it in place so its full walkthrough can finish.
  useEffect(() => {
    if (!canAdvance || !visible || overGallery || count < 2) return;
    const timer = window.setTimeout(() => move(1), advanceDelay);
    return () => window.clearTimeout(timer);
  }, [advanceDelay, canAdvance, center, count, overGallery, move, visible]);

  function select(index: number) {
    setBrowsing(true);
    setHovered(null);
    const delta = index - (center % count);
    const shortest = delta - Math.round(delta / count) * count;
    if (shortest) move(shortest);
  }

  useEffect(() => {
    const list = track.current;
    if (!list || count < 2) return;
    let last = -Infinity;
    let travel = 0;
    let advanced = false;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      const shifted = event.shiftKey && !event.deltaX;
      const dx = shifted ? event.deltaY : event.deltaX;
      if (!dx || (!shifted && Math.abs(dx) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      // Momentum keeps sending wheel events. Re-arm only after a quiet gap.
      if (event.timeStamp - last > 240) {
        travel = 0;
        advanced = false;
      }
      last = event.timeStamp;
      if (advanced) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1;
      travel += dx * unit;
      if (Math.abs(travel) < 24) return;
      advanced = true;
      setBrowsing(true);
      move(Math.sign(travel));
    }
    list.addEventListener("wheel", wheel, { passive: false });
    return () => list.removeEventListener("wheel", wheel);
  }, [count, move]);

  if (!current) return null;

  return (
    <div
      className={styles.carousel}
      data-paper={!animated || undefined}
      role="group"
      aria-label={animated ? "Animated invitations" : "Two-page cards"}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOverGallery(true);
      }}
      onPointerLeave={() => {
        setOverGallery(false);
        setHovered(null);
      }}
      onFocusCapture={() => setBrowsing(true)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const next = wrap(center + (event.key === "ArrowLeft" ? -1 : 1), count);
        select(next);
        event.currentTarget
          .querySelector<HTMLButtonElement>(`[data-picker="${next}"]`)
          ?.focus({ preventScroll: true });
      }}
    >
      <ul
        ref={track}
        className={styles.track}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          setBrowsing(true);
          dragged.current = false;
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId || dragged.current) return;
          const dx = Math.abs(event.clientX - start.x);
          if (dx > 10 && dx > Math.abs(event.clientY - start.y)) {
            dragged.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          if (!dragged.current) drag.current = null;
        }}
        onPointerUp={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId) return;
          drag.current = null;
          const dx = start.x - event.clientX;
          if (count > 1 && Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(start.y - event.clientY)) {
            dragged.current = true;
            move(Math.sign(dx));
          }
        }}
        onClickCapture={(event) => {
          if (dragged.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        {cards.map((design, index) => {
          const half = Math.floor(cards.length / 2);
          const distance = wrap(index - center + half, cards.length) - half;
          const featured = index === front;
          const inRange = Math.abs(distance) <= SIDE_CARDS;
          const tabIndex = distance === 0 ? undefined : -1;
          return (
            <li
              className={styles.card}
              style={{ "--distance": distance } as CSSProperties}
              data-right={distance > 0 || undefined}
              key={index + "-" + design.id}
              aria-hidden={!inRange}
              inert={!inRange}
              data-active={distance === 0 || undefined}
              data-distance={Math.abs(distance)}
              data-front={featured || undefined}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse" && !event.buttons && hovered !== index) {
                  if (index !== front) setFinished(null);
                  setHovered(index);
                }
              }}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
              }}
            >
              <div className={styles.artwork}>
                <Link
                  className={styles.previewLink}
                  href={design.guest}
                  aria-label={`Open ${design.title} invitation`}
                  tabIndex={tabIndex}
                  draggable={false}
                >
                  {"video" in design ? (
                    <span className={styles.frame} data-design={design.id}>
                      <Image
                        src={design.poster}
                        alt=""
                        fill
                        sizes="(min-width: 60rem) 21rem, 72vw"
                        className={styles.poster}
                        draggable={false}
                      />
                      {featured && playing && (
                        <video
                          ref={video}
                          src={design.video}
                          muted
                          playsInline
                          preload="none"
                          aria-hidden
                          className={styles.video}
                          onPlaying={(event) => {
                            event.currentTarget.dataset.playing = "true";
                          }}
                          onEnded={() => {
                            setManual(null);
                            setFinished(index);
                          }}
                          onError={() => {
                            setFinished(index);
                            setMessage(
                              `The ${design.title} preview could not play. Open the invitation to see it.`,
                            );
                          }}
                        />
                      )}
                    </span>
                  ) : (
                    <CardCover design={design} details={design.sample} titleAs="span" thumbnail />
                  )}
                </Link>
                {featured && "video" in design && (
                  <button
                    type="button"
                    className={styles.videoButton}
                    aria-label={`${playing ? "Stop" : "Play"} ${design.title} preview`}
                    tabIndex={tabIndex}
                    onClick={() => {
                      setMessage("");
                      setFinished(null);
                      setStopped(playing);
                      setManual(playing ? null : index);
                    }}
                  >
                    {playing ? (
                      <Square size={12} fill="currentColor" aria-hidden />
                    ) : (
                      <Play size={16} fill="currentColor" aria-hidden />
                    )}
                  </button>
                )}
              </div>
              <div className={styles.caption}>
                <h3>{design.title}</h3>
                <Link
                  href={design.editor}
                  className={styles.create}
                  aria-label={`Use this design: ${design.title}`}
                  tabIndex={tabIndex}
                >
                  Use this design <ArrowUpRight size={16} aria-hidden />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      <div className={styles.picker} role="group" aria-label="Select a design">
        {designs.map((design, index) => (
          <button
            type="button"
            key={design.id}
            data-picker={index}
            title={design.title}
            aria-label={`Show ${design.title}`}
            aria-current={design === current || undefined}
            onClick={() => select(index)}
          />
        ))}
      </div>
      <p className={message ? styles.message : "sr-only"} role="status">
        {message || (browsing ? current.title : "")}
      </p>
    </div>
  );
}

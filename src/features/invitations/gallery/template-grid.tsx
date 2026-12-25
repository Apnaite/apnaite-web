"use client";

import { track as trackEvent } from "@/lib/analytics";
import { ArrowRight, ArrowUpRight, Play, Square } from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import { useCallback, useEffect, type CSSProperties, useRef, useState } from "react";

import type { CardDesign } from "../two-page/content";
import { CardCover } from "../two-page/cover";
import type { InvitationTemplate } from "./content";
import styles from "./template-grid.module.css";

type Design = (InvitationTemplate | CardDesign) & { templateId: string };

const AUTO_ADVANCE_MS = 5200;
const SIDE_CARDS = 2;
/** After a card moves, the rest of that finger movement is ignored for this long. */
const lockMs = 350;

function wrap(index: number, length: number) {
  return ((index % length) + length) % length;
}

export function TemplateGrid({
  templates: designs,
  collection,
}: {
  templates: readonly Design[];
  collection?: { href: string; label: string };
}) {
  function recordUse(design: Design) {
    trackEvent("Clicked Use", {
      source: collection ? "home_carousel" : "invitations_animated",
      template_id: design.templateId,
      template_name: design.title,
      template_slug: design.id,
      template_type: "occasion" in design ? "paper" : "animated",
    });
  }
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const count = designs.length;
  // Extra copies let cards wrap behind the visible fan without moving the active video.
  const cards = [...designs, ...designs, ...designs];
  const [center, setCenter] = useState(count);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [overGallery, setOverGallery] = useState(false);
  const [visible, setVisible] = useState(false);
  const [settled, setSettled] = useState(false);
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
  const featuredDesign = cards[front];
  const playing =
    animated &&
    visible &&
    !stopped &&
    finished !== front &&
    (!reducedMotion || manual === front) &&
    (!collection || settled || hovered !== null || manual === front || browsing);
  const canAdvance =
    (!collection || settled) && animated && desktop && !reducedMotion && !browsing && !stopped;
  const advanceDelay = animated ? (current.previewHoldMs ?? AUTO_ADVANCE_MS) : 0;

  const cardCount = cards.length;
  const move = useCallback(
    (delta: number) => {
      setCenter((index) => wrap(index + delta, cardCount));
      setFinished(null);
      setHovered(null);
      setManual(null);
      setMessage("");
    },
    [cardCount],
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
    let ready = false;
    let settleTimer: number | undefined;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    // The fan is pinned over the courtyard. Observe the final section position
    // so the poster stays still until the cards have separated.
    const anchor = collection ? list.closest("section") : null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasReady = ready;
        const opening = anchor?.hasAttribute("data-fan") && entry.boundingClientRect.top > 0;
        inView = entry.intersectionRatio >= (opening ? 0.1 : 0.2);
        ready = opening ? entry.intersectionRatio >= 0.98 : inView;
        // Keep the lit poster visible as the fan settles. A hover or tap plays immediately.
        if (anchor && ready !== wasReady) {
          window.clearTimeout(settleTimer);
          if (ready) settleTimer = window.setTimeout(() => setSettled(true), 1500);
          else setSettled(false);
        }
        updateVisibility();
      },
      { threshold: [0.1, 0.2, 0.98] },
    );

    observer.observe(anchor ?? list);
    preferences();
    motion.addEventListener("change", preferences);
    pointer.addEventListener("change", preferences);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      window.clearTimeout(settleTimer);
      observer.disconnect();
      motion.removeEventListener("change", preferences);
      pointer.removeEventListener("change", preferences);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [collection]);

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

  // Keep the current design reachable on narrow screens without scrolling the page.
  useEffect(() => {
    const strip = picker.current;
    const dot = strip?.querySelector<HTMLButtonElement>("[aria-current]");
    if (!strip || !dot || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({
      left: dot.offsetLeft - (strip.clientWidth - dot.offsetWidth) / 2,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }, [center, reducedMotion]);

  function select(index: number) {
    setBrowsing(true);
    setHovered(null);
    const delta = index - (center % count);
    const shortest = delta - Math.round(delta / count) * count;
    if (shortest) move(shortest);
  }

  useEffect(() => {
    // On the whole carousel, not just the cards: a swipe that starts beside them is still meant
    // for it, and one the page doesn't cancel from its first event goes to Chrome as Back.
    const list = root.current;
    if (!list || count < 2) return;
    // One card per swipe. After a card moves, the rest of that swipe and its momentum are
    // ignored, but the next swipe re-arms even while momentum from the last one still arrives
    // (waiting for a quiet gap alone left the row stuck for quick, repeated swipes).
    let last = -Infinity;
    let lastMove = -Infinity;
    let travel = 0;
    let advanced = false;
    let direction = 0;
    let low = Infinity;
    function rearm() {
      travel = 0;
      advanced = false;
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      const shifted = event.shiftKey && !event.deltaX;
      const dx = shifted ? event.deltaY : event.deltaX;
      if (!dx || (!shifted && Math.abs(dx) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1;
      const step = dx * unit;
      const size = Math.abs(step);
      const sign = Math.sign(step);
      const sinceMove = event.timeStamp - lastMove;

      if (event.timeStamp - last > 240) {
        rearm(); // A pause always starts a new gesture.
      } else if (direction && sign !== direction) {
        // Trackpads send stray ±1 values mid-swipe. Only a real push the other way counts.
        if (size < 6) return;
        rearm();
      } else if (advanced) {
        if (shifted) {
          // A mouse wheel turned with Shift sends even ticks: step once per notch burst.
          if (sinceMove > 450) rearm();
        } else if (sinceMove > lockMs) {
          // Momentum only fades (with a little wobble). A clear jump in speed from the slowest
          // point since the lock is the next swipe starting.
          low = Math.min(low, size);
          if (size >= Math.max(low * 3, low + 10)) rearm();
        }
      }
      last = event.timeStamp;
      direction = sign;
      if (advanced) return;

      travel += step;
      if (Math.abs(travel) < 24) return;
      advanced = true;
      low = Infinity;
      lastMove = event.timeStamp;
      setBrowsing(true);
      move(Math.sign(travel));
    }
    list.addEventListener("wheel", wheel, { passive: false });
    return () => list.removeEventListener("wheel", wheel);
  }, [count, move]);

  if (!current) return null;

  return (
    <div
      ref={root}
      className={styles.carousel}
      data-arrival={collection ? true : undefined}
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
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setBrowsing(true);
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (collection) {
          const step = event.key === "ArrowLeft" ? -1 : 1;
          // The homepage has no picker dots. Keep keyboard focus on the new card.
          track.current
            ?.querySelector<HTMLAnchorElement>(
              step < 0
                ? "[data-distance='1']:not([data-right]) a"
                : "[data-distance='1'][data-right] a",
            )
            ?.focus({ preventScroll: true });
          move(step);
          return;
        }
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
            setBrowsing(true);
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
          // One extra on either side lets the outermost cards finish their exit.
          if (Math.abs(distance) > SIDE_CARDS + 1) return null;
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
              onPointerLeave={collection ? undefined : () => setHovered(null)}
              onFocus={(event) => {
                if (event.target.matches(":focus-visible")) setHovered(index);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
              }}
            >
              <div className={styles.artwork}>
                <Link
                  className={styles.previewLink}
                  href={routes.templateReel(
                    design.id,
                    collection ? "home_carousel" : "invitations_animated",
                  )}
                  prefetch={false}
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
                      setBrowsing(true);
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
              {!collection && (
                <div className={styles.caption}>
                  <h3>
                    <Link
                      href={routes.templateReel(
                        design.id,
                        collection ? "home_carousel" : "invitations_animated",
                      )}
                      prefetch={false}
                      tabIndex={tabIndex}
                    >
                      {design.title}
                    </Link>
                  </h3>
                  <Link
                    onClick={() => recordUse(design)}
                    href={design.editor}
                    className={styles.create}
                    aria-label={`Use this design: ${design.title}`}
                    tabIndex={tabIndex}
                  >
                    Use this design <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {collection ? (
        <div className={styles.featured}>
          <h3>
            <Link href={routes.templateReel(featuredDesign.id, "home_carousel")} prefetch={false}>
              {featuredDesign.title}
            </Link>
          </h3>
          <div className={styles.actions}>
            <Link
              className={styles.create}
              onClick={() => recordUse(featuredDesign)}
              href={featuredDesign.editor}
              aria-label={`Use this design: ${featuredDesign.title}`}
            >
              Use this design <ArrowUpRight size={16} aria-hidden />
            </Link>
            <Link className={styles.viewAll} href={collection.href}>
              {collection.label} <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      ) : (
        <div ref={picker} className={styles.picker} role="group" aria-label="Select a design">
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
      )}
      <p className={message ? styles.message : "sr-only"} role="status">
        {message || (browsing ? current.title : "")}
      </p>
    </div>
  );
}

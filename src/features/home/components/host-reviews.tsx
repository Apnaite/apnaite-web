"use client";

import { ArrowLeft, ArrowRight, Pause, Play, Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Section } from "@/components/layout";
import { Eyebrow, Heading, Highlight } from "@/components/ui";
import { hostStories } from "../content";
import styles from "./host-reviews.module.css";

const { items } = hostStories;
const pageNumber = (index: number) => String(index + 1).padStart(2, "0");

export function HostReviews() {
  const book = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [{ index, previous, direction }, setPage] = useState({
    index: 0,
    previous: -1,
    direction: 1,
  });
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const running = visible && !paused;

  useEffect(() => {
    if (window.location.hash !== "#reviews") return;
    // The scroll-driven hero above the book measures its height on hydration.
    const frame = requestAnimationFrame(() => {
      document.getElementById("reviews")?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = book.current;
    if (!element) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPaused(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);

    let onScreen = false;
    const sync = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio >= 0.45;
        sync();
      },
      { threshold: 0.45 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", updateMotion);
    };
  }, []);

  function turn(step: number) {
    setPage(({ index }) => ({
      index: (index + step + items.length) % items.length,
      previous: index,
      direction: step,
    }));
  }

  return (
    <Section
      id="reviews"
      spacing="none"
      tone="tint"
      className={styles.band}
      aria-labelledby="reviews-title"
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        turn(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <header>
        <Eyebrow>{hostStories.label}</Eyebrow>
        <Heading id="reviews-title" as="h2" className="mt-3 text-inverse">
          {hostStories.title} <Highlight>{hostStories.highlight}</Highlight>
        </Heading>
      </header>

      <div className={styles.book} ref={book}>
        <div className={styles.pages} data-direction={direction} data-turned={previous >= 0}>
          {items.map(({ names, place, occasion, quote, artwork }, i) => (
            <figure
              key={names}
              className={styles.spread}
              data-page={index === i ? "current" : previous === i ? "leaving" : undefined}
              aria-hidden={index !== i}
            >
              <div className={styles.left}>
                <div className={styles.print}>
                  <div className={styles.photo}>
                    <Image
                      src={artwork}
                      alt=""
                      fill
                      sizes="(max-width: 620px) 180px, (max-width: 1040px) 26vw, 260px"
                      className="object-cover"
                      draggable={false}
                    />
                  </div>
                  <span>{occasion}</span>
                  {/* The active print's outline doubles as the page clock. */}
                  {i === index && (
                    <svg className={styles.timer} aria-hidden>
                      <rect
                        width="100%"
                        height="100%"
                        rx="3"
                        pathLength="1"
                        style={{ animationPlayState: running ? "running" : "paused" }}
                        onAnimationEnd={() => turn(1)}
                      />
                    </svg>
                  )}
                </div>
              </div>
              <figcaption className={styles.right}>
                <div className={styles.stars} role="img" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} strokeWidth={1} fill="currentColor" aria-hidden />
                  ))}
                </div>
                <blockquote>“{quote}”</blockquote>
                <span className={styles.author}>{names}</span>
                <small>{place}</small>
              </figcaption>
            </figure>
          ))}
        </div>

        <button
          className={styles.toggle}
          type="button"
          aria-label={paused ? "Resume automatic page turns" : "Pause automatic page turns"}
          onClick={() => setPaused((value) => !value)}
          onTouchStart={({ touches }) => {
            touch.current =
              touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const end = event.changedTouches[0];
            const dx = end.clientX - start.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > 1.4 * Math.abs(end.clientY - start.y)) {
              event.preventDefault();
              turn(dx < 0 ? 1 : -1);
            }
          }}
        >
          <span className={styles.ribbon}>
            {paused ? (
              <Play aria-hidden fill="currentColor" />
            ) : (
              <Pause aria-hidden fill="currentColor" />
            )}
          </span>
        </button>
      </div>

      <div className={styles.controls}>
        <button type="button" aria-label="Previous review" onClick={() => turn(-1)}>
          <ArrowLeft aria-hidden />
        </button>
        <div aria-hidden className={styles.numbers}>
          {pageNumber(index)}
          <span />
          {pageNumber(items.length - 1)}
        </div>
        <span className="sr-only" aria-live={running ? "off" : "polite"} aria-atomic="true">
          Review {index + 1} of {items.length} by {items[index].names}
        </span>
        <button type="button" aria-label="Next review" onClick={() => turn(1)}>
          <ArrowRight aria-hidden />
        </button>
      </div>
    </Section>
  );
}

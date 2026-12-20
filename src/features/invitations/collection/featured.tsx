import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { CardCover } from "../two-page/cover";
import type { Format, Item } from "./content";
import styles from "./collection.module.css";

const animatedArt = [
  "shikara-lake",
  "gulmohar-house",
  "ram-mandir",
  "devalaya-temple",
  "mogra-tide",
  "fort-of-stars",
  "palace-express",
  "cedar-snow",
];

export function featuredItems(items: Item[], format: Format) {
  const kind = format === "all" ? "animated" : format;
  const matching = items.filter((item) => item.kind === kind);
  if (kind !== "animated") return matching;
  // Only these designs have landscape artwork for the banner.
  const featured = animatedArt.flatMap((id) => matching.filter((item) => item.design.id === id));
  if (featured.length || format !== "all") return featured;
  const fallback = items.find((item) => item.kind !== "animated");
  return items.filter((item) => item.kind === fallback?.kind);
}

const interval = 3500;
const artwork = (id: string) => "/images/invitation-templates/scenes/" + id;

export function Featured({
  featured,
  previewing,
  actions,
  reaction,
  onPreview,
}: {
  featured: Item[];
  previewing: boolean;
  actions: (item: Item) => ReactNode;
  reaction: (item: Item) => ReactNode;
  onPreview: (item: Item) => void;
}) {
  const format = featured[0].kind;
  const initial = Math.max(
    0,
    featured.findIndex(({ design }) => design.id === "ram-mandir"),
  );
  const banner = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number; started: number } | null>(null);
  const [{ index, previous }, setSlide] = useState({ index: initial, previous: -1 });
  const playback = useRef({ index: initial, remaining: interval });

  function setIndex(next: number) {
    setSlide((current) =>
      current.index === next ? current : { index: next, previous: current.index },
    );
  }
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [holding, setHolding] = useState(false);
  const item = featured[index];

  useEffect(() => {
    const element = banner.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReducedMotion(reduced.matches);
    motion();
    reduced.addEventListener("change", motion);
    let onScreen = false;
    const refresh = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio >= 0.35;
        refresh();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", motion);
    };
  }, []);

  const running =
    featured.length > 1 &&
    visible &&
    !reducedMotion &&
    !previewing &&
    !focused &&
    !hovered &&
    !holding;
  useEffect(() => {
    // Resume the slide clock with the paused CSS zoom.
    if (playback.current.index !== index) playback.current = { index, remaining: interval };
    if (!running) return;
    const clock = playback.current;
    const start = performance.now();
    const timer = window.setTimeout(() => setIndex((index + 1) % featured.length), clock.remaining);
    return () => {
      window.clearTimeout(timer);
      clock.remaining = Math.max(0, clock.remaining - (performance.now() - start));
    };
  }, [running, index, featured.length]);

  return (
    <section
      ref={banner}
      className={styles.feature}
      style={{ "--slide-duration": interval + "ms" } as CSSProperties}
      data-paper={format === "paper" || undefined}
      data-video={format === "video" || undefined}
      data-running={running}
      aria-label="Featured invitations"
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHovered(false);
      }}
      onContextMenu={(e) => {
        if (touch.current) e.preventDefault();
      }}
      onTouchStart={(e) => {
        if (e.touches.length !== 1) {
          touch.current = null;
          setHolding(false);
          return;
        }
        const point = e.touches[0];
        touch.current = { x: point.clientX, y: point.clientY, started: e.timeStamp };
        setHolding(true);
      }}
      onTouchCancel={() => {
        touch.current = null;
        setHolding(false);
      }}
      onTouchEnd={(e) => {
        setHolding(false);
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        // A hold over a button should resume playback without also activating it.
        if (e.timeStamp - touch.current.started >= 350 && e.cancelable) e.preventDefault();
        touch.current = null;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          setIndex((index + (dx < 0 ? 1 : -1) + featured.length) % featured.length);
        }
      }}
    >
      {featured.map(({ design, kind }, i) => (
        <div
          aria-hidden="true"
          key={design.id}
          className={styles.scene}
          data-design={design.id}
          data-active={i === index}
          data-moving={i === index || i === previous}
          onTransitionEnd={(event) => {
            // Reset the hidden photo so swiping back starts a fresh zoom.
            if (i === index && event.propertyName === "opacity") {
              setSlide({ index, previous: -1 });
            }
          }}
        >
          {kind === "paper" ? (
            <>
              <Image src={design.artwork} alt="" fill sizes="100vw" className={styles.backdrop} />
              <div className={styles.stationery}>
                <CardCover design={design} details={design.sample} titleAs="span" thumbnail />
              </div>
            </>
          ) : kind === "video" ? (
            <Image
              src={design.poster}
              alt=""
              fill
              sizes="(max-width:740px) 100vw, 62vw"
              className={styles.backdrop}
            />
          ) : (
            <picture>
              <source media="(max-width: 680px)" srcSet={artwork(design.id) + "-mobile.webp"} />
              <Image
                src={artwork(design.id) + ".webp"}
                alt=""
                fill
                unoptimized
                loading="eager"
                fetchPriority={i === initial ? "high" : "low"}
              />
            </picture>
          )}
        </div>
      ))}
      <button
        type="button"
        className={styles.featurePreview}
        onClick={() => onPreview(item)}
        aria-label={"Open featured reel for " + item.title}
      />
      <div className={styles.copy}>
        {[index, previous].map((i) =>
          i < 0 ? null : (
            <div key={featured[i].design.id} className={styles.headline} aria-hidden={i !== index}>
              <p className={styles.eyebrow}>
                {format === "video" ? "Featured video" : "Featured invitation"}
                {i === index && reaction(item)}
              </p>
              <h2>{featured[i].title}</h2>
            </div>
          ),
        )}
        {actions(item)}
      </div>
      <div className={styles.strip}>
        {featured.map(({ design, kind, title }, i) => (
          <button
            key={design.id}
            type="button"
            aria-label={"Open reel for " + title}
            aria-current={i === index || undefined}
            onClick={() => {
              setIndex(i);
              onPreview(featured[i]);
            }}
            className={styles.thumb}
          >
            {kind === "paper" ? (
              <span className={styles.miniature}>
                <CardCover design={design} details={design.sample} titleAs="span" thumbnail />
              </span>
            ) : (
              <Image
                src={kind === "video" ? design.poster : artwork(design.id) + ".webp"}
                alt=""
                fill
                sizes="(max-width:740px) 12vw, 90px"
              />
            )}
            {i === index && (
              <svg className={styles.progress} aria-hidden="true" fill="none" stroke="currentColor">
                <rect width="100%" height="100%" rx="10" opacity="0.38" strokeWidth="2" />
                <rect
                  width="100%"
                  height="100%"
                  rx="10"
                  pathLength="1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}

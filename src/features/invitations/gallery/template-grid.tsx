"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Square } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import type { InvitationTemplate } from "./content";
import styles from "./template-grid.module.css";

type PreviewId = InvitationTemplate["id"];
type PlaybackMode = "hover" | "manual" | "scroll";
type CarouselItem = {
  key: string;
  cycle: number;
  template: InvitationTemplate;
};
type Playback = {
  element: HTMLVideoElement;
  key: string;
  mode: PlaybackMode;
};

const CYCLES = 5;
const AUTO_ADVANCE_MS = 5200;

function release(element: HTMLVideoElement) {
  element.pause();
  element.removeAttribute("src");
  element.load();
}

export function TemplateGrid({
  templates,
  scrollPreviewId,
}: {
  templates: readonly InvitationTemplate[];
  scrollPreviewId?: PreviewId;
}) {
  const grid = useRef<HTMLUListElement>(null);
  const playback = useRef<Playback | null>(null);
  const animationFrame = useRef<number | null>(null);
  const interactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The carousel starts in the middle cycle, on the requested preview (or the first design).
  const templateCount = templates.length;
  const preferred = scrollPreviewId
    ? templates.findIndex((template) => template.id === scrollPreviewId)
    : 0;
  const startIndex = templateCount ? templateCount * 2 + Math.max(0, preferred) : 0;
  const startKey = (scrollPreviewId ?? "") + ":" + templates.map(({ id }) => id).join(",");

  const activeIndexRef = useRef(startIndex);
  const [activeIndex, setActiveIndex] = useState(startIndex);
  // When the designs or the requested preview change, start again from the new position.
  // Adjusting state during render (instead of in an effect) avoids an extra render pass.
  const [currentStartKey, setCurrentStartKey] = useState(startKey);
  if (currentStartKey !== startKey) {
    setCurrentStartKey(startKey);
    setActiveIndex(startIndex);
  }
  const [requestedKey, setRequestedKey] = useState<string | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [autoPaused, setAutoPaused] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const items = useMemo<CarouselItem[]>(
    () =>
      Array.from({ length: CYCLES }, (_, cycle) =>
        templates.map((template) => ({
          key: String(cycle) + "-" + template.id,
          cycle,
          template,
        })),
      ).flat(),
    [templates],
  );
  const activeCycle = templateCount ? Math.floor(activeIndex / templateCount) : 0;
  const activeItem = items[activeIndex];
  const advanceDelay = activeItem?.template.previewHoldMs ?? AUTO_ADVANCE_MS;

  const stop = useCallback((element?: HTMLVideoElement) => {
    const current = playback.current;
    if (!current || (element && current.element !== element)) return;
    playback.current = null;
    release(current.element);
    setRequestedKey(null);
    setPlayingKey(null);
  }, []);

  const normalizeIndex = useCallback(
    (index: number) => {
      if (!templateCount) return 0;
      if (index < templateCount) return index + templateCount * 2;
      if (index >= templateCount * (CYCLES - 1)) return index - templateCount * 2;
      return index;
    },
    [templateCount],
  );

  const scrollToIndex = useCallback((index: number, smooth: boolean) => {
    const list = grid.current;
    const card = list?.querySelector<HTMLElement>('[data-carousel-index="' + index + '"]');
    if (!list || !card) return;
    const listRect = list.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const left =
      list.scrollLeft + cardRect.left - listRect.left + cardRect.width / 2 - list.clientWidth / 2;
    list.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const selectIndex = useCallback(
    (rawIndex: number, smooth = true) => {
      const index = normalizeIndex(rawIndex);
      activeIndexRef.current = index;
      setActiveIndex(index);
      scrollToIndex(index, smooth);
    },
    [normalizeIndex, scrollToIndex],
  );

  const begin = useCallback(
    (template: InvitationTemplate, key: string, element: HTMLVideoElement, mode: PlaybackMode) => {
      if (document.hidden || playback.current?.key === key) return;
      stop();
      setStatus("");
      const next: Playback = { element, key, mode };
      playback.current = next;
      setRequestedKey(key);
      // Videos stay unloaded until a card reaches the centre or a guest hovers/focuses it.
      element.src = template.video;
      element.muted = true;
      void element.play().catch(() => {
        if (playback.current !== next) return;
        stop(element);
        if (mode === "manual")
          setStatus("The walkthrough for " + template.title + " could not play.");
      });
    },
    [stop],
  );

  const markInteraction = useCallback(() => {
    setInteracting(true);
    if (interactionTimer.current) clearTimeout(interactionTimer.current);
    interactionTimer.current = setTimeout(() => setInteracting(false), 2600);
  }, []);

  const onScroll = useCallback(() => {
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
    animationFrame.current = requestAnimationFrame(() => {
      const list = grid.current;
      if (!list) return;
      const listCenter = list.getBoundingClientRect().left + list.clientWidth / 2;
      const cards = Array.from(list.querySelectorAll<HTMLElement>("[data-carousel-index]"));
      let nearestIndex = activeIndexRef.current;
      let nearestDistance = Number.POSITIVE_INFINITY;

      for (const card of cards) {
        const index = Number(card.dataset.carouselIndex);
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - listCenter);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      }

      const normalized = normalizeIndex(nearestIndex);
      if (normalized === activeIndexRef.current) return;
      activeIndexRef.current = normalized;
      setActiveIndex(normalized);
      if (normalized !== nearestIndex) scrollToIndex(normalized, false);
    });
  }, [normalizeIndex, scrollToIndex]);

  useEffect(() => {
    if (!templateCount) return;
    activeIndexRef.current = startIndex;
    scrollToIndex(startIndex, false);
  }, [startIndex, startKey, scrollToIndex, templateCount]);

  useEffect(() => {
    const list = grid.current;
    if (!list) return;

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.08 },
    );
    visibilityObserver.observe(list);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motion.matches);
    const onMotionChange = () => {
      setReducedMotion(motion.matches);
      if (motion.matches && playback.current?.mode !== "manual") stop();
    };
    const onVisibility = () => {
      const shown = !document.hidden;
      setTabVisible(shown);
      if (!shown) stop();
    };
    const onPageHide = () => stop();

    motion.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      visibilityObserver.disconnect();
      motion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
      if (interactionTimer.current) clearTimeout(interactionTimer.current);
      const current = playback.current;
      playback.current = null;
      if (current) release(current.element);
    };
  }, [stop]);

  useEffect(() => {
    if (!visible || !tabVisible) stop();
  }, [stop, tabVisible, visible]);

  useEffect(() => {
    if (!activeItem || reducedMotion || !visible || !tabVisible || !grid.current) return;
    const video = Array.from(
      grid.current.querySelectorAll<HTMLVideoElement>("video[data-carousel-key]"),
    ).find((element) => element.dataset.carouselKey === activeItem.key);
    if (video) begin(activeItem.template, activeItem.key, video, "scroll");
  }, [activeItem, begin, reducedMotion, tabVisible, visible]);

  useEffect(() => {
    if (
      autoPaused ||
      pointerInside ||
      focusInside ||
      interacting ||
      reducedMotion ||
      !visible ||
      !tabVisible ||
      templateCount < 2
    )
      return;

    const timer = window.setInterval(() => {
      selectIndex(activeIndexRef.current + 1);
    }, advanceDelay);
    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    advanceDelay,
    autoPaused,
    focusInside,
    interacting,
    pointerInside,
    reducedMotion,
    selectIndex,
    tabVisible,
    templateCount,
    visible,
  ]);

  const move = (direction: -1 | 1) => {
    markInteraction();
    selectIndex(activeIndexRef.current + direction);
  };

  return (
    <div className={styles.carousel}>
      <div className={styles.toolbar}>
        <p>Hover a card to bring it forward and watch its invitation unfold.</p>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.controlButton}
            aria-label="Previous invitation"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={17} aria-hidden />
          </button>
          <button
            type="button"
            className={styles.pauseButton}
            aria-pressed={autoPaused}
            onClick={() => setAutoPaused((paused) => !paused)}
          >
            {autoPaused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
            {autoPaused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className={styles.controlButton}
            aria-label="Next invitation"
            onClick={() => move(1)}
          >
            <ArrowRight size={17} aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={grid}
        className={styles.track}
        data-hovering={hoveredIndex !== null ? "true" : undefined}
        aria-label="Invitation designs"
        onScroll={onScroll}
        onMouseEnter={() => setPointerInside(true)}
        onMouseLeave={() => setPointerInside(false)}
        onPointerDown={markInteraction}
        onTouchStart={markInteraction}
        onWheel={markInteraction}
        onFocusCapture={() => setFocusInside(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
        }}
      >
        {items.map((item, index) => (
          <TemplateCard
            key={item.key}
            item={item}
            index={index}
            activeIndex={activeIndex}
            hovered={hoveredIndex === index}
            setHovered={setHoveredIndex}
            reducedMotion={reducedMotion}
            accessible={item.cycle === activeCycle}
            requested={requestedKey === item.key}
            playing={playingKey === item.key}
            begin={begin}
            stop={stop}
            onPlaying={(key) => {
              if (playback.current?.key === key) setPlayingKey(key);
            }}
            onFailure={(element, key) => {
              if (playback.current?.key !== key) return;
              const manual = playback.current.mode === "manual";
              stop(element);
              if (manual) {
                setStatus("The walkthrough for " + item.template.title + " could not load.");
              }
            }}
          />
        ))}
      </ul>

      <p className={styles.trackHint}>
        Drag or swipe to explore <span aria-hidden>·</span> centred invitations play automatically
      </p>
      <p className="sr-only" role="status">
        {status}
      </p>
    </div>
  );
}

function TemplateCard({
  item,
  index,
  activeIndex,
  hovered,
  setHovered,
  reducedMotion,
  accessible,
  requested,
  playing,
  begin,
  stop,
  onPlaying,
  onFailure,
}: {
  item: CarouselItem;
  index: number;
  activeIndex: number;
  hovered: boolean;
  setHovered: (index: number | null) => void;
  reducedMotion: boolean;
  accessible: boolean;
  requested: boolean;
  playing: boolean;
  begin: (
    template: InvitationTemplate,
    key: string,
    element: HTMLVideoElement,
    mode: PlaybackMode,
  ) => void;
  stop: (element?: HTMLVideoElement) => void;
  onPlaying: (key: string) => void;
  onFailure: (element: HTMLVideoElement, key: string) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const distance = Math.min(Math.abs(index - activeIndex), 2);
  const active = index === activeIndex;

  function promote(event?: PointerEvent) {
    if (event && event.pointerType !== "mouse") return;
    setHovered(index);
    const element = video.current;
    if (element) begin(item.template, item.key, element, "hover");
  }

  function dismissHover() {
    setHovered(null);
  }

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (requested) stop(element);
    else begin(item.template, item.key, element, "manual");
  }

  return (
    <li
      className={styles.card}
      data-carousel-index={index}
      data-distance={distance}
      data-active={active ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
      data-playing={playing ? "true" : undefined}
      aria-hidden={!accessible}
      inert={!accessible}
      onPointerEnter={reducedMotion ? undefined : (event) => promote(event)}
      onPointerLeave={dismissHover}
      onFocus={() => setHovered(index)}
      onBlur={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setHovered(null);
        }
      }}
    >
      <Link
        href={item.template.guest}
        className={styles.previewLink}
        aria-label={"Open " + item.template.title + " invitation"}
        tabIndex={accessible ? undefined : -1}
      >
        <span className={styles.frame}>
          <Image
            src={item.template.poster}
            alt=""
            fill
            sizes="(min-width: 76rem) 18rem, (min-width: 52rem) 22rem, 68vw"
            className={styles.poster}
          />
          <video
            ref={video}
            muted
            playsInline
            preload="none"
            aria-hidden
            className={styles.video}
            data-carousel-key={item.key}
            data-playing={playing ? "true" : undefined}
            onPlaying={() => onPlaying(item.key)}
            onEnded={(event) => stop(event.currentTarget)}
            onError={(event) => onFailure(event.currentTarget, item.key)}
          />
          <span className={styles.previewHint}>
            {playing ? "Playing invitation" : "Open invitation"}
            <ArrowUpRight size={13} aria-hidden />
          </span>
        </span>
      </Link>

      <div className={styles.cardInfo}>
        <p className={styles.style}>{item.template.style}</p>
        <Link
          href={item.template.guest}
          className={styles.titleLink}
          tabIndex={accessible ? undefined : -1}
        >
          {item.template.title}
        </Link>
        <div className={styles.actions}>
          <Link
            href={item.template.editor}
            className={styles.create}
            aria-label={"Use this design: " + item.template.title}
            tabIndex={accessible ? undefined : -1}
          >
            Use this design <ArrowUpRight size={14} aria-hidden />
          </Link>
          <button
            type="button"
            className={styles.videoButton}
            aria-label={(requested ? "Stop" : "Play") + " " + item.template.title + " walkthrough"}
            onClick={togglePlayback}
            tabIndex={accessible ? undefined : -1}
          >
            {requested ? <Square size={14} aria-hidden /> : <Play size={14} aria-hidden />}
            <span>{requested ? "Stop" : "Watch"}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

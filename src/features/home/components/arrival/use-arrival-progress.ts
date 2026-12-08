"use client";

import { useEffect, type RefObject } from "react";

import type { ArrivalPhase } from "./types";

/** [start, end] of each animated value, as a fraction of the total scroll distance. */
type Timeline = Record<string, [number, number]>;

const baseTimeline: Timeline = {
  "--approach": [0.04, 0.7],
  "--interior-scale": [0.44, 1],
  "--interior": [0.35, 0.7],
  "--heading": [0.01, 0.27],
  "--arrival": [0.7, 0.94],
};

/** With a gate, the doors swing clear before the camera moves forward. */
const gateTimeline: Timeline = {
  ...baseTimeline,
  "--gate-left": [0.02, 0.34],
  "--gate-right": [0.045, 0.37],
  "--gate-visibility": [0.365, 0.39],
  "--approach": [0.39, 0.93],
  "--interior-scale": [0.46, 0.96],
  "--interior": [0.46, 0.62],
  "--heading": [0.035, 0.3],
  "--arrival": [0.8, 0.96],
};

/** These values count down (1 → 0) instead of up. */
const reversed = new Set(["--heading", "--gate-visibility"]);

/** Short screens and "reduce motion" get the plain, non-animated layout. */
const STATIC_QUERY = "(prefers-reduced-motion: reduce), (max-height: 519px)";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Smoothstep easing of `progress` between `start` and `end`. */
function ease(progress: number, start: number, end: number) {
  const t = clamp((progress - start) / (end - start));
  return t * t * (3 - 2 * t);
}

/**
 * Drives the scroll-linked hero. While the tall `wrapper` scrolls past, the sticky `stage`
 * stays on screen and this hook writes CSS custom properties (0 → 1) onto the wrapper:
 * --approach, --interior, --heading, --arrival, --gate-left ... The CSS does the drawing.
 *
 * It also sets data attributes the CSS keys off:
 *   data-motion  the tall scroll layout is active
 *   data-ready   values have been written at least once
 *   data-phase   "opening" | "travelling" | "arrived"
 *
 * Values are written straight to the DOM on animation frames, so scrolling never
 * re-renders React.
 */
export function useArrivalProgress(
  wrapperRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
  { hasGate }: { hasGate: boolean },
) {
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return;

    const tracks = Object.entries(hasGate ? gateTimeline : baseTimeline);
    const openedAt = hasGate ? 0.37 : 0.24;
    const staticLayout = window.matchMedia(STATIC_QUERY);

    let frame = 0;
    let needsMeasure = true;
    let distance = 0;
    let stickyTop = 0;
    let last: number | undefined;

    const setPhase = (phase: ArrivalPhase) => {
      if (wrapper.dataset.phase !== phase) wrapper.dataset.phase = phase;
    };

    const measure = () => {
      wrapper.setAttribute("data-motion", "");
      distance = Math.max(0, wrapper.offsetHeight - stage.offsetHeight);
      const top = getComputedStyle(stage).top;
      const value = Number.parseFloat(top) || 0;
      stickyTop = top.endsWith("%") ? (value * document.documentElement.clientHeight) / 100 : value;
      needsMeasure = false;
    };

    const showStatic = () => {
      wrapper.removeAttribute("data-motion");
      wrapper.removeAttribute("data-ready");
      setPhase("arrived");
      if (last !== undefined) {
        wrapper.style.removeProperty("--travel");
        for (const [property] of tracks) wrapper.style.removeProperty(property);
        last = undefined;
      }
    };

    const draw = (progress: number) => {
      if (progress === last) return;
      wrapper.style.setProperty("--travel", progress.toFixed(5));
      for (const [property, [start, end]] of tracks) {
        const eased = ease(progress, start, end);
        wrapper.style.setProperty(
          property,
          (reversed.has(property) ? 1 - eased : eased).toFixed(5),
        );
      }
      setPhase(progress < openedAt ? "opening" : progress < 0.87 ? "travelling" : "arrived");
      if (last === undefined) wrapper.setAttribute("data-ready", "");
      last = progress;
    };

    const update = () => {
      frame = 0;
      if (staticLayout.matches) return showStatic();
      if (needsMeasure) measure();
      if (!distance) return showStatic();
      draw(clamp((stickyTop - wrapper.getBoundingClientRect().top) / distance));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const invalidate = () => {
      needsMeasure = true;
      schedule();
    };
    const onScroll = () => {
      if (!staticLayout.matches && distance > 0) schedule();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("pageshow", invalidate);
    staticLayout.addEventListener("change", invalidate);

    const observer = new ResizeObserver(() => {
      if (wrapper.hasAttribute("data-motion")) invalidate();
    });
    observer.observe(wrapper);
    observer.observe(stage);

    update();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("pageshow", invalidate);
      staticLayout.removeEventListener("change", invalidate);
      observer.disconnect();
    };
  }, [wrapperRef, stageRef, hasGate]);
}

/** Smoothly scrolls to the end of the scene (used by the "Scroll to open the gate" button). */
export function scrollToSceneEnd(wrapper: HTMLElement, stage: HTMLElement) {
  const start = wrapper.getBoundingClientRect().top + window.scrollY;
  const travel = wrapper.offsetHeight - stage.offsetHeight;
  window.scrollTo({ top: Math.round(start + travel * 0.97), behavior: "smooth" });
}

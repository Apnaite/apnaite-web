"use client";

import { useEffect, type RefObject } from "react";

import { sections } from "../../content";
import { PHONE_QUERY } from "../../use-phone";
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
  { hasGate, staticOnPhones }: { hasGate: boolean; staticOnPhones: boolean },
) {
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return;

    const fan = hasGate ? document.getElementById(sections.invitations) : null;
    const panel = fan?.querySelector<HTMLElement>("[data-fan-stage]");
    const cards = panel?.querySelector<HTMLElement>("[data-fan-cards]");
    const copyAction = stage.querySelector<HTMLElement>("[data-copy-action]");
    const tracks = Object.entries(hasGate ? gateTimeline : baseTimeline);
    const openedAt = hasGate ? 0.37 : 0.24;
    const staticLayout = window.matchMedia(
      STATIC_QUERY + (staticOnPhones ? ", " + PHONE_QUERY : ""),
    );

    let frame = 0;
    let needsMeasure = true;
    let distance = 0;
    let fanDistance = 0;
    let lastFan: number | undefined;
    let stickyTop = 0;
    let last: number | undefined;
    let wheelDistance = 0;
    let wheelReset = 0;
    let settling = false;

    const setPhase = (phase: ArrivalPhase) => {
      if (wrapper.dataset.phase !== phase) wrapper.dataset.phase = phase;
    };

    const measure = () => {
      wrapper.setAttribute("data-motion", "");
      if (fan) {
        wrapper.dataset.fan ??= "waiting";
        fan.dataset.fan ??= "waiting";
      }
      fanDistance = fan ? stage.offsetHeight : 0;
      distance = Math.max(0, wrapper.offsetHeight - stage.offsetHeight - fanDistance);
      const top = getComputedStyle(stage).top;
      const value = Number.parseFloat(top) || 0;
      stickyTop = top.endsWith("%") ? (value * document.documentElement.clientHeight) / 100 : value;
      needsMeasure = false;
    };

    const resetFan = () => {
      if (!fan) return;
      stage.inert = false;
      if (panel) panel.inert = false;
      if (cards) cards.inert = false;
      fan.style.removeProperty("--actions-visibility");
      delete wrapper.dataset.fan;
      wrapper.style.removeProperty("--courtyard-copy");
      delete fan.dataset.fan;
      lastFan = undefined;
    };

    const showStatic = () => {
      resetFan();
      if (copyAction) copyAction.inert = false;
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
        const value = reversed.has(property) ? 1 - eased : eased;
        wrapper.style.setProperty(property, value.toFixed(5));
        // The copy's button can't be pressed once the copy has all but faded out.
        if (copyAction && property === "--heading") copyAction.inert = value < 0.15;
      }
      setPhase(progress < openedAt ? "opening" : progress < 0.87 ? "travelling" : "arrived");
      if (last === undefined) wrapper.setAttribute("data-ready", "");
      last = progress;
    };

    // A · Fan uses a single reversible timeline. Each pair rises before it
    // spreads, so the first visible frame is a stack over the courtyard.
    const drawFan = (p: number) => {
      if (!fan || lastFan === p) return;
      lastFan = p;
      const write = (name: string, value: number) => fan.style.setProperty(name, value.toFixed(5));
      wrapper.style.setProperty("--courtyard-copy", (1 - ease(p, 0, 0.29)).toFixed(5));
      wrapper.dataset.fan = p >= 0.29 ? "covered" : "waiting";
      stage.inert = p >= 0.29;
      // Keep the format tabs available while the cards are still spreading.
      const headline = ease(p, 0.29, 0.59);
      if (panel) panel.inert = headline === 0;
      if (cards) cards.inert = p < 0.85;
      fan.style.setProperty("--actions-visibility", p > 0.68 ? "visible" : "hidden");
      fan.dataset.fan = p < 0.9 ? "opening" : "open";
      write("--backdrop", ease(p, 0, 0.58));
      write("--headline", headline);
      write("--actions", ease(p, 0.68, 0.98));
      for (let pair = 0; pair <= 2; pair++) {
        const rise = 0.12 + pair * 0.03;
        const spread = 0.23 + pair * 0.06;
        write("--rise-" + pair, ease(p, rise, rise + 0.38));
        write("--spread-" + pair, ease(p, spread, spread + 0.55));
      }
    };

    const update = () => {
      frame = 0;
      if (staticLayout.matches) return showStatic();
      if (needsMeasure) measure();
      if (!distance) return showStatic();
      const scroll = stickyTop - wrapper.getBoundingClientRect().top;
      draw(clamp(scroll / distance));
      if (fanDistance) drawFan(clamp((scroll - distance) / fanDistance));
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

    // Let careful, short scrolls scrub the scene naturally. A deliberate large
    // wheel gesture settles at the courtyard so the next section is easy to see.
    const onWheel = (event: WheelEvent) => {
      if (staticLayout.matches || event.deltaY <= 0 || settling || !distance) return;
      const heroStart = wrapper.getBoundingClientRect().top + window.scrollY;
      const heroEnd = heroStart + distance;
      if (window.scrollY < heroStart || window.scrollY >= heroEnd - 2) return;

      wheelDistance += event.deltaY;
      window.clearTimeout(wheelReset);
      wheelReset = window.setTimeout(() => (wheelDistance = 0), 180);
      if (wheelDistance < 80) return;

      event.preventDefault();
      wheelDistance = 0;
      settling = true;
      window.scrollTo({ top: heroStart + distance, behavior: "smooth" });
      window.setTimeout(() => (settling = false), 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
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
      resetFan();
      if (copyAction) copyAction.inert = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(wheelReset);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("pageshow", invalidate);
      staticLayout.removeEventListener("change", invalidate);
      observer.disconnect();
    };
  }, [wrapperRef, stageRef, hasGate, staticOnPhones]);
}

/** Smoothly scrolls to the end of the scene (used by the "Scroll to open the gate" button). */
export function scrollToSceneEnd(wrapper: HTMLElement, stage: HTMLElement) {
  const start = wrapper.getBoundingClientRect().top + window.scrollY;
  const travel =
    wrapper.offsetHeight - stage.offsetHeight * (wrapper.hasAttribute("data-fan") ? 2 : 1);
  window.scrollTo({ top: Math.round(start + travel * 0.97), behavior: "smooth" });
}

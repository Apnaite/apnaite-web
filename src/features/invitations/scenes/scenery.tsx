import { isIllustrated, type IllustratedDesign } from "./heritage";
import { useEffect, useRef } from "react";
import { GardenStage } from "./garden";
import { FestivalStage } from "./festival";
import { Panorama } from "./landscapes";
import {
  hasLandscape,
  isSixthPlace,
  isFifthPlace,
  isFourthPlace,
  type ScrollPlace,
} from "./content";
import s from "./journey.module.css";
import { paint } from "./journey-motion";
import { animatePassage } from "./journey-scroll";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
type Slot = {
  item: HTMLElement;
  top: number;
  height: number;
  motion?: ReturnType<typeof animatePassage>;
  progress?: number;
};

export function Scenery({
  place,
  children,
}: {
  place: ScrollPlace | IllustratedDesign;
  children?: React.ReactNode;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const view = frame.current!;
    const canvas = surface.current;
    const context = canvas?.getContext("2d");
    const root = view.parentElement!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      viewport = 0,
      start = 0,
      travel = 0;
    let id = 0,
      last = 0,
      elapsed = 0,
      progress = 0,
      target = 0;
    let visible = false,
      dirty = true;
    let slots: Slot[] = [];
    let riverStart = 0;
    let paintVisible = false;

    function measure() {
      const rect = root.getBoundingClientRect();
      const nextViewport = document.documentElement.clientHeight;
      // Layout is read only when fonts, the viewport or the content change.
      // In particular, opening an RSVP field mustn't restart the whole journey.
      start = rect.top + window.scrollY;
      width = view.clientWidth;
      height = place === "ayodhya" && canvas ? canvas.clientHeight : view.clientHeight;
      travel = Math.max(1, rect.height - view.clientHeight);
      const old = new Map(slots.map((slot) => [slot.item, slot]));
      slots = Array.from(root.querySelectorAll<HTMLElement>("." + s.passage), (item) => {
        const box = item.getBoundingClientRect();
        const previous = old.get(item);
        old.delete(item);
        const animate =
          !media.matches &&
          !!box.height &&
          item.dataset.act !== "reply" &&
          !item.hasAttribute("data-still");
        const keep =
          previous &&
          previous.height === box.height &&
          viewport === nextViewport &&
          !!previous.motion === animate;
        if (!keep) previous?.motion?.cancel();
        const motion = keep
          ? previous.motion
          : animate
            ? animatePassage(item, place, nextViewport, box.height)
            : undefined;
        return { item, top: box.top - rect.top, height: box.height, motion };
      });
      old.forEach((slot) => slot.motion?.cancel());
      // The printed pages cover the river. Start the lamps as the first
      // evening section enters, even if the story or album was omitted.
      if (place === "ayodhya") {
        const evening = slots.find(({ item }) =>
          item.matches('[data-act="story"],[data-act="album"],[data-act="venue"]'),
        );
        riverStart = (evening?.top ?? 0) - view.clientHeight;
      }
      viewport = nextViewport;
      if (!width || !height) return;
      // Keep the canvas within a mobile-sized pixel budget on Retina desktops.
      const dpr = Math.min(devicePixelRatio, 1.6, Math.sqrt(1800000 / (width * height)));
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (canvas && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
        context?.setTransform(w / width, 0, 0, h / height, 0, 0);
      }
      update();
      progress = target;
      view.style.setProperty("--travel", String(progress));
      draw();
    }

    function update() {
      dirty = false;
      const y = window.scrollY - start;
      target = media.matches ? 0 : clamp(y / travel);
      paintVisible = !!context && (place !== "ayodhya" || y >= riverStart);
      let chapter = slots[0]?.item.dataset.act || "welcome";
      for (const slot of slots) {
        const top = slot.top - y;
        if (top <= viewport * 0.5) chapter = slot.item.dataset.act!;
        const p = clamp((viewport - top) / (viewport + slot.height));
        if (p === slot.progress) continue;
        slot.progress = p;
        if (place === "neel" || place === "ayodhya") {
          // These pages stay in document flow. Keep partially visible controls
          // interactive, and pause decorations only when completely off screen.
          slot.item.toggleAttribute("data-resting", p === 0 || p === 1);
        } else {
          // Only the nearer panel can receive taps during a dissolve.
          const behind = top > viewport * 0.5 || top + slot.height < viewport * 0.5;
          slot.item.toggleAttribute("data-backstage", !!slot.motion && behind);
        }
        slot.motion?.scrub?.(p);
      }
      if (view.dataset.act !== chapter) {
        view.dataset.act = chapter;
        if (media.matches) draw();
      }
    }
    function draw() {
      if (!paintVisible || !context || !width || !height || isIllustrated(place)) return;
      context.clearRect(0, 0, width, height);
      paint(
        context,
        place,
        width,
        height,
        media.matches ? 0 : elapsed,
        progress,
        view.dataset.act === "finale",
      );
    }

    function tick(now: number) {
      id = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (dirty) update();
      if (!media.matches) {
        elapsed += dt;
        // Ease only the distant scenery. Text and controls stay under the finger.
        if (progress !== target) {
          progress += (target - progress) * (1 - Math.exp(-dt * 13));
          if (Math.abs(target - progress) < 0.00005) progress = target;
          view.style.setProperty("--travel", progress.toFixed(5));
        }
        // The illustrated landscapes use composited CSS motion at rest.
        // Only the canvas scenes need a continuous draw loop.
        draw();
        if (paintVisible || progress !== target) id = requestAnimationFrame(tick);
      }
    }
    function scroll() {
      dirty = true;
      if (!id && visible && !document.hidden) id = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(id);
      id = last = 0;
      view.toggleAttribute("data-paused", !visible || document.hidden);
      scroll();
    }
    function changeMotion() {
      measure();
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(view);
    const size = new ResizeObserver(measure);
    size.observe(view);
    size.observe(root);
    media.addEventListener("change", changeMotion);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      size.disconnect();
      slots.forEach((slot) => slot.motion?.cancel());
      cancelAnimationFrame(id);
      media.removeEventListener("change", changeMotion);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
    };
  }, [place]);
  return (
    <>
      <div className={s.stage} ref={frame} aria-hidden="true">
        {isIllustrated(place) ? (
          children
        ) : place === "ayodhya" ? (
          <div className={s.river} />
        ) : isSixthPlace(place) ? (
          <GardenStage place={place} />
        ) : isFifthPlace(place) ? (
          <FestivalStage place={place} />
        ) : isFourthPlace(place) ? (
          <Panorama place={place} />
        ) : (
          <>
            <div className={s.landscape} />
            <div className={s.second} />
            <div className={s.prop} />
            <div className={s.prop} />
            {place === "lake" && <div className={s.boat} />}
          </>
        )}
      </div>
      {!isIllustrated(place) && !hasLandscape(place) && (
        <canvas ref={surface} className={s.effects} aria-hidden="true" />
      )}
    </>
  );
}

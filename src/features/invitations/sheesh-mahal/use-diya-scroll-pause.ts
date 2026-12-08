import { useCallback, useEffect, useRef } from "react";

const flameRevealMs = 1_200;
const maxHoldMs = 1_650;

type ScrollPause = {
  release: () => void;
  playbackStarted: () => void;
};

export function useDiyaScrollPause(reducedMotion: boolean) {
  const pause = useRef<ScrollPause | null>(null);

  const release = useCallback(() => pause.current?.release(), []);
  const playbackStarted = useCallback(() => pause.current?.playbackStarted(), []);

  useEffect(() => release, [release]);
  useEffect(() => {
    if (reducedMotion) release();
  }, [reducedMotion, release]);

  const hold = useCallback((stage: HTMLElement, position: number) => {
    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { top, bottom, height } = stage.getBoundingClientRect();
    const viewport = window.innerHeight;
    const visible = Math.min(bottom, viewport) - Math.max(top, 0);
    // A jump to the date, or a restored reading position, should not pin the cover.
    if (visible < Math.min(height, viewport) * 0.7) return;

    const deadline = performance.now() + maxHoldMs;
    let timer = window.setTimeout(endPause, maxHoldMs);

    function endPause() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      pause.current = null;
    }

    function onScroll() {
      const current = window.scrollY;
      if (current < position - 1) {
        endPause();
      } else if (current > position + 1) {
        // This also catches native touch momentum and keyboard scroll during the brief hold.
        window.scrollTo({ top: position, behavior: "instant" });
      }
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.deltaY < 0) {
        endPause();
      } else if (event.deltaY > Math.abs(event.deltaX) && event.cancelable) {
        event.preventDefault();
      }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" || event.key === "Tab") endPause();
    }

    function onVisibility() {
      if (document.hidden) endPause();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    pause.current = {
      release: endPause,
      playbackStarted() {
        // Keep the lamp in view through ignition, even with a little startup buffering.
        window.clearTimeout(timer);
        timer = window.setTimeout(endPause, Math.min(flameRevealMs, deadline - performance.now()));
      },
    };
  }, []);

  return { hold, playbackStarted, release };
}

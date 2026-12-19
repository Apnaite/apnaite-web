import { useEffect, useState, type RefObject } from "react";

import { useIsEditorPreview } from "./editor-preview";

// Wheel events closer together than this belong to one gesture (a trackpad flick and its momentum).
const gestureGapMs = 250;

/**
 * Keeps the opening in view while the first scroll gesture plays out, then releases normal page
 * scrolling. Only that first gesture is held: a new scroll, swipe or key press hands the page back
 * at once, so a guest who keeps scrolling is never stuck waiting for the animation.
 */
export function useScrollOpening(holdMs: number, afterCover?: RefObject<HTMLElement | null>) {
  const [opened, setOpened] = useState(false);
  // The editor's preview has no guest to scroll: it opens by itself.
  const preview = useIsEditorPreview();
  useEffect(() => {
    if (!holdMs || preview) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || window.scrollY > 0) {
      const frame = requestAnimationFrame(() => setOpened(true));
      return () => cancelAnimationFrame(frame);
    }
    let started = false;
    let release: number | undefined;
    let approaching = false;
    const stage = afterCover?.current;
    function reveal() {
      approaching = false;
      window.clearTimeout(release);
      setOpened(true);
      release = window.setTimeout(cleanup, holdMs);
    }
    let touchY = 0;
    let lastWheel = -Infinity;

    function open(event?: Event) {
      if (reduced.matches) {
        setOpened(true);
        cleanup();
        return;
      }
      if (event?.cancelable) event.preventDefault();
      if (started) return;
      started = true;
      // Rambagh starts with a separate devotional page. Unroll as the next page settles.
      if (stage && event && stage.getBoundingClientRect().top > window.innerHeight * 0.25) {
        approaching = true;
        stage.scrollIntoView({ behavior: "smooth", block: "center" });
        release = window.setTimeout(reveal, 1000);
        return;
      }
      reveal();
    }
    function wheel(e: WheelEvent) {
      if (started) {
        const newGesture = e.timeStamp - lastWheel > gestureGapMs;
        lastWheel = e.timeStamp;
        // Scrolling back up, or scrolling again after the first flick settles, releases the page.
        if (e.deltaY < 0 || newGesture) cleanup();
        else if (e.cancelable) e.preventDefault();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && e.deltaY > Math.abs(e.deltaX)) {
        lastWheel = e.timeStamp;
        open(e);
      }
    }
    function touchStart(e: TouchEvent) {
      // A second touch is a new gesture. Browsers decide at its start whether it can scroll.
      if (started) {
        cleanup();
        return;
      }
      touchY = e.touches[0].clientY;
    }
    function swipe(e: TouchEvent) {
      if (started && e.touches.length === 1 && e.touches[0].clientY - touchY > 6) {
        cleanup();
        return;
      }
      if (e.touches.length === 1 && touchY - e.touches[0].clientY > 6) open(e);
    }
    function key(e: KeyboardEvent) {
      if (started) {
        cleanup();
        return;
      }
      if (
        e.target === document.body &&
        !e.shiftKey &&
        ["ArrowDown", "PageDown", " "].includes(e.key)
      )
        open(e);
    }
    function scroll() {
      if (approaching && stage) {
        const rect = stage.getBoundingClientRect();
        if (rect.top + rect.height / 2 <= window.innerHeight * 0.62) reveal();
      } else if (!started && window.scrollY > 0) open();
    }
    function cleanup() {
      if (approaching) setOpened(true);
      window.clearTimeout(release);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", swipe);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", swipe, { passive: false });
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll);
    return cleanup;
  }, [holdMs, afterCover, preview]);
  return holdMs > 0 && !opened && !preview;
}

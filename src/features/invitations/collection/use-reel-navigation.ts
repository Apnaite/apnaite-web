import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export function useReelNavigation(start: number, count: number) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  // Keep positions consecutive across the wrap so the adjacent slides keep their DOM nodes.
  const [position, setPosition] = useState(start);
  const move = useCallback(
    (step: number) => {
      if (count > 1) setPosition((current) => current + step);
    },
    [count],
  );

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const element = dialog.current!;
    const stage = viewport.current!;
    if (count < 2) return;

    // A fresh swipe can start while the trackpad is still sending momentum from
    // the last one. A timer reset on every event would swallow the new swipe.
    let lastWheel = -Infinity;
    let lastStep = -Infinity;
    let previousTick = false;
    let peak = 0;
    let low = Infinity;
    let distance = 0;
    let advanced = false;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX))
        return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      const delta = event.deltaY * unit;
      const size = Math.abs(delta);
      const gap = event.timeStamp - lastWheel;
      const sinceStep = event.timeStamp - lastStep;
      const reversing = distance * delta < 0;
      const fresh = gap >= 140;
      if (!fresh && reversing && size < 5) return; // trackpad jitter

      // Recognise spaced wheel ticks, a renewed push after the speed dipped,
      // and sustained scrolling. A single fading fling only crosses one slide.
      const tick = gap >= 80 && size >= 32;
      const repeatedTick = previousTick && tick && size >= peak * 0.95;
      previousTick = tick;
      const push = sinceStep >= 85 && low < peak * 0.7 && size >= Math.max(low * 1.8, low + 5);
      const held = sinceStep >= 380 && size >= Math.max(6, peak * 0.75);
      if (fresh || reversing || (advanced && (repeatedTick || push || held))) {
        distance = 0;
        advanced = false;
        peak = 0;
        low = Infinity;
      }
      lastWheel = event.timeStamp;
      peak = Math.max(peak, size);
      if (advanced) {
        low = size === peak ? size : Math.min(low, size);
        return;
      }
      distance += delta;
      if (Math.abs(distance) >= 32) {
        advanced = true;
        lastStep = event.timeStamp;
        move(Math.sign(distance));
      }
    }

    function key(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target instanceof HTMLInputElement
      )
        return;
      if (["ArrowUp", "PageUp", "ArrowDown", "PageDown"].includes(event.key)) {
        event.preventDefault();
        if (!event.repeat) move(event.key === "ArrowUp" || event.key === "PageUp" ? -1 : 1);
      }
    }

    let origin: Touch | undefined;
    let offset = 0;
    function cancel() {
      origin = undefined;
      offset = 0;
      stage.removeAttribute("data-dragging");
      stage.style.removeProperty("--drag");
    }
    function startTouch(event: TouchEvent) {
      cancel();
      if (event.touches.length === 1 && !(event.target instanceof HTMLInputElement)) {
        origin = event.touches[0];
      }
    }
    function drag(event: TouchEvent) {
      if (!origin || event.touches.length !== 1) return;
      const point = event.touches[0];
      const dy = point.clientY - origin.clientY;
      const dx = point.clientX - origin.clientX;
      if (!offset && Math.abs(dy) < 7 && Math.abs(dx) < 7) return;
      if (!offset && Math.abs(dx) > Math.abs(dy)) return cancel();
      const limit = stage.clientHeight;
      offset = Math.max(-limit, Math.min(limit, dy));
      stage.setAttribute("data-dragging", "");
      stage.style.setProperty("--drag", offset + "px");
    }
    function release() {
      if (Math.abs(offset) > Math.min(56, stage.clientHeight * 0.1)) move(-Math.sign(offset));
      cancel();
    }

    element.addEventListener("wheel", wheel, { passive: false });
    // A shortlist write temporarily disables the focused button and focus can
    // fall back to the document. Keep keyboard navigation working in that gap.
    document.addEventListener("keydown", key);
    element.addEventListener("touchstart", startTouch, { passive: true });
    element.addEventListener("touchmove", drag, { passive: true });
    element.addEventListener("touchend", release);
    element.addEventListener("touchcancel", cancel);
    return () => {
      element.removeEventListener("wheel", wheel);
      document.removeEventListener("keydown", key);
      element.removeEventListener("touchstart", startTouch);
      element.removeEventListener("touchmove", drag);
      element.removeEventListener("touchend", release);
      element.removeEventListener("touchcancel", cancel);
    };
  }, [count, move]);

  return { dialog, viewport, position };
}

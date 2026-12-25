import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { createWheelSteps } from "./wheel-steps";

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

    const wheelStep = createWheelSteps();
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX))
        return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      const step = wheelStep(event.deltaY * unit, event.timeStamp);
      if (step) move(step);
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

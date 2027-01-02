"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useEffect, useRef, type FocusEvent, type PointerEvent } from "react";

import styles from "./editor-sheet.module.css";

/**
 * The phone layout of the invitation editors: `root` on the page, `top` on its heading, `stage`
 * on the preview, `sheet` on the form, then `fields` and `actions` inside the form.
 */
export { styles as sheetStyles };

const phone = "(max-width: 859px)";

/**
 * Keeps the sheet above the on-screen keyboard. A keyboard doesn't resize the page; browsers
 * only report it through the visual viewport, so its height is passed on to the styles.
 */
export function useSheetAboveKeyboard() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;

    let scrollTimer: number | undefined;
    const update = () => {
      // Pinch zoom shrinks the visual viewport too. Only a keyboard should lift the sheet.
      const zoomed = viewport.scale > 1.01;
      const keyboard = window.innerHeight - viewport.height - viewport.offsetTop;
      root.style.setProperty("--editor-keyboard", (zoomed ? 0 : Math.max(0, keyboard)) + "px");
      root.style.setProperty(
        "--editor-visible",
        (zoomed ? window.innerHeight : viewport.height) + "px",
      );
    };

    const resize = () => {
      update();
      window.clearTimeout(scrollTimer);
      if (!window.matchMedia(phone).matches || viewport.scale > 1.01) return;
      scrollTimer = window.setTimeout(() => {
        const field = document.activeElement;
        if (field?.matches("input, textarea")) field.scrollIntoView({ block: "nearest" });
      }, 100);
    };

    update();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", update);
    return () => {
      window.clearTimeout(scrollTimer);
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", update);
      root.style.removeProperty("--editor-keyboard");
      root.style.removeProperty("--editor-visible");
    };
  }, []);
}

/** For the form's `onFocus`: after the keyboard opens, the field is scrolled back into the sheet. */
export function keepFieldInView(event: FocusEvent<HTMLElement>) {
  const field = event.target;
  if (!window.matchMedia(phone).matches || !field.matches("input, textarea")) return;
  window.setTimeout(() => {
    if (document.activeElement === field) field.scrollIntoView({ block: "nearest" });
  }, 300);
}

/**
 * The sheet's handle: the part being edited, arrows to the parts before and after, and a way
 * to fold the sheet down to see the whole invitation. Swiping it up or down does the same.
 */
export function SheetBar({
  label,
  count,
  open,
  onOpenChange,
  onPrevious,
  onNext,
}: {
  label: string;
  /** Where this part is in the form, for example "2 of 5". */
  count: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Left out on the first part. */
  onPrevious?: () => void;
  /** Left out on the last part. */
  onNext?: () => void;
}) {
  const startY = useRef<number>(undefined);
  const swiped = useRef(false);

  function pointerUp(event: PointerEvent) {
    if (startY.current === undefined) return;
    const moved = event.clientY - startY.current;
    startY.current = undefined;
    if (Math.abs(moved) < 24) return;
    // The lift also clicks whatever the swipe started on.
    swiped.current = true;
    window.setTimeout(() => (swiped.current = false), 300);
    onOpenChange(moved < 0);
  }

  function toggle() {
    if (!swiped.current) onOpenChange(!open);
  }

  return (
    <div
      className={styles.bar}
      onPointerDown={(event) => (startY.current = event.clientY)}
      onPointerUp={pointerUp}
      onPointerCancel={() => (startY.current = undefined)}
    >
      <button type="button" className={styles.barTitle} aria-expanded={open} onClick={toggle}>
        <strong>{label}</strong>
        <span>{count}</span>
      </button>
      <button type="button" aria-label="Previous part" disabled={!onPrevious} onClick={onPrevious}>
        <ChevronLeft aria-hidden />
      </button>
      <button type="button" aria-label="Next part" disabled={!onNext} onClick={onNext}>
        <ChevronRight aria-hidden />
      </button>
      <button
        type="button"
        aria-label={open ? "Hide the fields" : "Show the fields"}
        onClick={toggle}
      >
        {open ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
      </button>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";

const revealDistance = 24;

type ScrollReveal = (stage: HTMLElement, position: number) => void;

export function useInvitationReveal(onScrollReveal?: ScrollReveal) {
  const [openedBy, setOpenedBy] = useState<"tap" | "scroll" | null>(null);
  const stage = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (openedBy) return;

    const scrollPosition = () => Math.max(0, window.scrollY);
    let previous = scrollPosition();
    let start = previous;

    function onScroll() {
      const position = scrollPosition();
      const movingDown = position > previous;
      if (position < previous) start = position;
      previous = position;

      if (!movingDown || position - start < revealDistance || !stage.current) return;
      const { top, bottom } = stage.current.getBoundingClientRect();
      const viewport = window.innerHeight;
      // The reveal follows the actual scroll frame, including pages with a cover ahead of it.
      const revealAt = Math.max(revealDistance, position + top - viewport * 0.55);
      if (position < revealAt || (start >= revealAt && bottom < viewport * 0.2)) return;

      window.removeEventListener("scroll", onScroll);
      onScrollReveal?.(stage.current, position);
      setOpenedBy((current) => current ?? "scroll");
    }

    // Let the browser place the page before counting downward movement.
    const frame = requestAnimationFrame(() => {
      previous = scrollPosition();
      start = previous;
      window.addEventListener("scroll", onScroll, { passive: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onScrollReveal, openedBy]);

  useEffect(() => {
    if (openedBy === "tap") title.current?.focus({ preventScroll: true });
  }, [openedBy]);

  return {
    open: openedBy !== null,
    openFromTap: () => setOpenedBy((current) => current ?? "tap"),
    stage,
    title,
  };
}

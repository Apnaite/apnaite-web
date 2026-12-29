import { useEffect, useRef, useState } from "react";
import { useIsEditorPreview } from "./editor-preview";
import { useScrollOpening } from "./use-scroll-opening";

export function useInvitationReveal(holdMs: number) {
  const editing = useIsEditorPreview();
  const [play, setPlay] = useState(0);
  const [tapped, setTapped] = useState(-1);
  const [revealed, setRevealed] = useState(-1);
  const stage = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const skipRequested = useRef(false);
  const waiting = useScrollOpening(play || tapped === play ? 0 : holdMs);
  const open = editing || (play ? tapped === play : !waiting);
  const locked = !editing && revealed !== play;

  useEffect(() => {
    if (!play || open) return;
    // The replacement cover needs a closed frame to animate from on replay.
    stage.current?.getBoundingClientRect();
    const id = requestAnimationFrame(() => setTapped(play));
    return () => cancelAnimationFrame(id);
  }, [play, open]);

  useEffect(() => {
    const cover = stage.current;
    const heading = title.current;
    if (!open || !locked || !cover || !heading) return;
    let current = true;
    // The names may animate on an enclosing paper panel. Ignore drifting
    // petals, the seal and controls, which can outlast the reveal.
    const transitions = cover.getAnimations({ subtree: true }).filter((animation) => {
      const effect = animation.effect as KeyframeEffect | null;
      return (
        effect?.target?.contains(heading) && Number.isFinite(effect.getComputedTiming().endTime)
      );
    });
    if (skipRequested.current) finish();
    Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
      if (!current) return;
      setRevealed(play);
      if (tapped === play) heading.focus({ preventScroll: true });
    });
    return () => {
      current = false;
    };
  }, [open, locked, play, tapped]);

  useEffect(() => {
    const cover = stage.current;
    if (!cover || locked) return;
    const observer = new IntersectionObserver(([entry]) => {
      cover.toggleAttribute("data-resting", !entry.isIntersecting);
    });
    observer.observe(cover);
    return () => observer.disconnect();
  }, [locked]);

  function finish() {
    skipRequested.current = false;
    for (const animation of stage.current?.getAnimations({ subtree: true }) ?? []) {
      if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
    }
  }
  function skip() {
    if (open) finish();
    else {
      skipRequested.current = true;
      setTapped(play);
    }
  }
  function replay() {
    window.scrollTo({ top: 0, behavior: "instant" });
    setPlay((n) => n + 1);
  }
  return { open, openFromTap: () => setTapped(play), stage, title, locked, skip, replay, play };
}

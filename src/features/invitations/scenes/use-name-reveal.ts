import { useEffect, useRef, useState } from "react";
import { useIsEditorPreview } from "../components/editor-preview";

export function useNameReveal(animationKey: number, waiting: boolean, replay: () => void) {
  const editing = useIsEditorPreview();
  const heading = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLElement>(null);
  const fastForward = useRef(false);
  const [revealed, setRevealed] = useState<number | null>(null);
  const locked = !editing && revealed !== animationKey;
  // A second gesture can end the initial wheel guard. Keep the document one
  // screen tall until this particular cover's name animation actually finishes.
  useEffect(() => {
    if (!locked || waiting) return;
    let current = true;
    // The atelier covers animate each name independently. Other covers
    // animate the whole heading. Ignore any decorative loops in either.
    const animations =
      heading.current
        ?.getAnimations({ subtree: true })
        .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime)) ?? [];
    if (fastForward.current) {
      fastForward.current = false;
      finishOpening();
    }
    // Reduced motion has no animations. Cancelling an animation (e.g. changing
    // the accessibility setting during playback) must also release the page.
    Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (current) setRevealed(animationKey);
    });
    return () => {
      current = false;
    };
  }, [animationKey, locked, waiting]);
  // Some covers keep snow, petals and lamp flames moving indefinitely.
  // Rest them only after the name reveal, as soon as the cover leaves view.
  useEffect(() => {
    const cover = stage.current;
    if (locked || editing || !cover) return;
    const observer = new IntersectionObserver(([entry]) => {
      cover.toggleAttribute("data-resting", !entry.isIntersecting);
    });
    observer.observe(cover);
    return () => {
      observer.disconnect();
      cover.removeAttribute("data-resting");
    };
  }, [locked, editing, animationKey]);
  function finishOpening() {
    for (const animation of stage.current?.getAnimations({ subtree: true }) ?? []) {
      if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
    }
  }
  function skip() {
    if (waiting) {
      fastForward.current = true;
      replay();
    } else finishOpening();
  }
  function showInvitation() {
    document.getElementById("journey")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return { stage, heading, locked, skip, showInvitation };
}

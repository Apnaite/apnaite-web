import type { ScrollPlace } from "./content";
import s from "./journey.module.css";

// The view timeline runs on the untransformed passage. Never read the moving
// card's bounds to position it again. A tall card has a longer reading interval.
type ViewConstructor = new (options: { subject: Element }) => AnimationTimeline;
const ease = "cubic-bezier(.33,0,.32,1)";
const release = "cubic-bezier(.68,0,.67,1)";

export function animatePassage(
  item: HTMLElement,
  place: ScrollPlace,
  viewport: number,
  height: number,
) {
  const frame = item.querySelector<HTMLElement>("." + s.frame)!;
  const View = (window as Window & { ViewTimeline?: ViewConstructor }).ViewTimeline;
  const timeline = View && new View({ subject: item });
  const tracks: Animation[] = [];
  const edge = Math.min(0.5, viewport / (height + viewport));
  const side = item.matches(":nth-child(even)") ? -1 : 1;
  function track(node: Element | null, frames: Keyframe[]) {
    if (!node) return;
    const animation = node.animate(frames, {
      fill: "both",
      ...(timeline ? { timeline } : { duration: 1000 }),
    });
    if (!timeline) animation.pause();
    tracks.push(animation);
  }

  // At either end, restore the real document position for scrollIntoView,
  // keyboard focus, and the invitation editor. The reset happens out of sight.
  function move(start: string, end: string, hold = 0.14, node: Element | null = frame) {
    const land = edge * (1 - hold);
    track(node, [
      { offset: 0, transform: "none" },
      { offset: 0.001, transform: start, easing: ease },
      { offset: land, transform: "none" },
      { offset: 1 - land, transform: "none", easing: release },
      { offset: 0.999, transform: end },
      { offset: 1, transform: "none" },
    ]);
  }
  function fade(begin: number, full: number, node: Element | null = frame) {
    track(node, [
      { offset: 0, opacity: 0 },
      { offset: edge * begin, opacity: 0, easing: "ease-in-out" },
      { offset: edge * full, opacity: 1 },
      { offset: 1 - edge * full, opacity: 1, easing: "ease-in-out" },
      { offset: 1 - edge * begin, opacity: 0 },
      { offset: 1, opacity: 0 },
    ]);
  }

  // Linear vertical travel keeps the reading plane still. The independent
  // transform track is eased, so turning back follows exactly the same path.
  function pin(fraction = 1) {
    const distance = fraction * viewport * (1 - 0.001 / edge);
    track(frame, [
      { offset: 0, translate: "none" },
      { offset: 0.001, translate: "0 " + -distance + "px" },
      { offset: edge, translate: "0 0" },
      { offset: 1 - edge, translate: "0 0" },
      { offset: 0.999, translate: "0 " + distance + "px" },
      { offset: 1, translate: "none" },
    ]);
  }
  const picture = frame.querySelector("." + s.picture);
  switch (place) {
    case "temple": {
      // Cross a pair of carved pillars, with the next inscription deeper in the hall.
      pin();
      const inscription = frame.lastElementChild;
      fade(0.48, 0.74, inscription);
      move("scale(.58) translateY(-4%)", "scale(1.28) translateY(3%)", 0.1, inscription);
      const aisle = frame.querySelector("." + s.colonnade);
      fade(0.08, 0.48, aisle);
      move("scale(.32)", "scale(2.1)", 0.015, aisle);
      move(
        "rotate(-32deg) scale(.55)",
        "rotate(18deg) scale(1.08)",
        0.06,
        frame.querySelector("." + s.kolam),
      );
      break;
    }
    case "haveli": {
      // Rotate from one side of the open courtyard to the next.
      pin(0.96);
      fade(0.09, 0.37);
      const turn = (dir: number) =>
        `perspective(1700px) translateX(${dir * 102}%) rotateY(${-dir * 68}deg) scale(.86)`;
      track(frame, [
        { offset: 0, transform: "none" },
        { offset: edge * 0.035, transform: turn(side), easing: "ease-in-out" },
        { offset: edge * 0.945, transform: "none" },
        { offset: 1 - edge * 0.945, transform: "none", easing: "ease-in-out" },
        { offset: 1 - edge * 0.035, transform: turn(side) },
        { offset: 1, transform: "none" },
      ]);
      move("scale(1.09)", "scale(1.06)", 0.04, picture);
      break;
    }
    case "saffron": {
      // The paper stays at print scale as two rollers expose it from the centre.
      pin();
      fade(0.45, 0.59);
      const scroll = frame.lastElementChild;
      const closed = "inset(50% 0% 50% 0%)",
        open = "inset(-3% -4% -3% -4%)";
      track(scroll, [
        { offset: 0, clipPath: closed },
        { offset: edge * 0.5, clipPath: closed, easing: ease },
        { offset: edge * 0.925, clipPath: open },
        { offset: 1 - edge * 0.925, clipPath: open, easing: release },
        { offset: 1 - edge * 0.5, clipPath: closed },
        { offset: 1, clipPath: closed },
      ]);
      frame.querySelectorAll("." + s.spindles + " i").forEach((roller, index) => {
        const folded = index ? "translateY(-50%)" : "translateY(50%)";
        track(roller, [
          { offset: 0, transform: folded },
          { offset: edge * 0.5, transform: folded, easing: ease },
          { offset: edge * 0.925, transform: "none" },
          { offset: 1 - edge * 0.925, transform: "none", easing: release },
          { offset: 1 - edge * 0.5, transform: folded },
          { offset: 1, transform: folded },
        ]);
      });
      break;
    }
    case "alpine": {
      // The moving foreground and distant ridges travel at different speeds.
      pin(0.24);
      const ridge = frame.querySelector("." + s.cloudBank + " b");
      track(ridge, [
        { offset: 0, opacity: 0, transform: "translateY(42%)" },
        { offset: edge * 0.27, opacity: 0.15 },
        { offset: edge * 0.5, opacity: 0.94, transform: "translateY(4%)" },
        { offset: edge * 0.73, opacity: 0, transform: "translateY(-34%)" },
        { offset: 1, opacity: 0, transform: "translateY(-34%)" },
      ]);
      fade(0.22, 0.68, frame.lastElementChild);
      move("translateY(15%)", "translateY(-18%)", 0.09, frame.lastElementChild);
      frame.querySelectorAll("." + s.cloudBank + " i").forEach((mist, i) => {
        const drift = i ? 1 : -1;
        move(`translate(${drift * 22}%, -35%)`, `translate(${-drift * 27}%, 45%)`, 0.01, mist);
      });
      break;
    }
    case "silk": {
      // A bias-cut ribbon leads the edge of the reveal.
      pin(0.84);
      fade(0.27, 0.55);
      const cloth = frame.lastElementChild;
      const hidden = "polygon(0% 0%,100% 0%,100% 0%,0% 0%)";
      const full = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
      const edgeCut =
        side === 1
          ? "polygon(0% 0%,100% 0%,100% 34%,0% 72%)"
          : "polygon(0% 0%,100% 0%,100% 72%,0% 34%)";
      track(cloth, [
        { offset: 0, clipPath: hidden },
        { offset: edge * 0.49, clipPath: hidden, easing: "ease-in" },
        { offset: edge * 0.65, clipPath: edgeCut, easing: "ease-out" },
        { offset: edge * 0.86, clipPath: full },
        { offset: 1 - edge * 0.86, clipPath: full, easing: "ease-in" },
        { offset: 1 - edge * 0.65, clipPath: edgeCut, easing: "ease-out" },
        { offset: 1 - edge * 0.49, clipPath: hidden },
        { offset: 1, clipPath: hidden },
      ]);
      frame.querySelectorAll("." + s.sashes + " i").forEach((sash, index) => {
        const sign = index ? 1 : -1;
        const sweep = `translateY(-70svh) rotate(${side * sign * 28}deg)`;
        const rest = `translateY(62svh) rotate(${side * sign * -12}deg)`;
        const landing = edge * (0.84 + 0.045 * index);
        track(sash, [
          { offset: 0, transform: sweep },
          { offset: edge * 0.4, transform: sweep, easing: "ease-in-out" },
          { offset: landing, transform: rest },
          { offset: 1 - landing, transform: rest, easing: "ease-in-out" },
          { offset: 1 - edge * 0.4, transform: sweep },
          { offset: 1, transform: sweep },
        ]);
      });
      break;
    }

    case "jasmine":
      pin(0.14);
      fade(0.02, 0.45);
      move("translateY(8%) rotate(-1.8deg)", "translateY(-5%) rotate(1.2deg)");
      move("translateY(12%)", "translateY(-9%)", 0.04, picture);
      break;
    case "lake":
      pin();
      fade(0.493, 0.745);
      move("translateX(-32vw) scale(.83)", "translateX(33vw) scale(1.12)", 0.1);
      break;
    case "train":
      pin();
      fade(0.068, 0.235);
      // The incoming and departing coaches share a curve and stay coupled.
      track(frame, [
        { offset: 0, transform: "none" },
        { offset: edge * 0.065, transform: "translateX(100%)", easing: "ease-in-out" },
        { offset: edge * 0.935, transform: "none" },
        { offset: 1 - edge * 0.935, transform: "none", easing: "ease-in-out" },
        { offset: 1 - edge * 0.065, transform: "translateX(-100%)" },
        { offset: 1, transform: "none" },
      ]);
      break;
    case "pine":
      pin(0.83);
      // Printed photos overlap as solid sheets. Fade only at the outer edge
      // so two sets of ceremony details never show through one another.
      track(frame, [
        { offset: 0, transform: "none" },
        {
          offset: edge * 0.04,
          transform: "translateX(83%) rotate(26deg) scale(.93)",
          easing: "ease-in-out",
        },
        { offset: edge * 0.91, transform: "none" },
        { offset: 1 - edge * 0.91, transform: "none", easing: "ease-in-out" },
        { offset: 1 - edge * 0.04, transform: "translateX(-72%) rotate(-22deg) scale(1.04)" },
        { offset: 1, transform: "none" },
      ]);
      fade(0.045, 0.21);
      for (const sign of [-1, 1]) {
        const folded = "translateX(" + sign * 68 + "%) rotate(" + sign * 13 + "deg)";
        move(
          folded,
          folded,
          0.04,
          frame.querySelector(
            "." + s.gallery + " > div > :" + (sign === 1 ? "first" : "last") + "-child",
          ),
        );
      }
      break;
    case "fort":
      pin();
      fade(0.49, 0.71);
      move("scale(.62)", "scale(1.34)", 0.1);
      move(
        `rotate(${side * 48}deg)`,
        `rotate(${side * -48}deg)`,
        0.01,
        frame.querySelector("." + s.orbit),
      );
      break;
    case "lakshmi":
      pin(0.22);
      fade(0.08, 0.63);
      move("scale(.83)", "scale(.94)");
      frame.querySelectorAll("." + s.bloom + " i").forEach((petal, index) => {
        const open = "rotate(" + (index - 4) * 19 + "deg)";
        const closed = "rotate(" + (index - 4) * 4 + "deg)";
        const land = edge * (0.74 + 0.05 * Math.abs(index - 4));
        track(petal, [
          { offset: 0, transform: closed, easing: ease },
          { offset: land, transform: open },
          { offset: 1 - land, transform: open, easing: release },
          { offset: 1, transform: closed },
        ]);
      });
      break;
    case "kedar":
      move(`translateX(${side * 11}vw)`, `translateX(${-side * 9}vw)`);
      track(item.querySelector("." + s.route + " path"), [
        { offset: 0, strokeDashoffset: 1 },
        { offset: edge * 0.38, strokeDashoffset: 1 },
        { offset: 1 - edge * 0.62, strokeDashoffset: 0 },
      ]);
      fade(0.04, 0.42);
      break;
    case "vrindavan":
      pin(0.32);
      move("rotate(24deg)", "rotate(-21deg)", 0.075);
      fade(0.1, 0.59);
      break;
    case "khatu":
    case "ayodhya": {
      pin();
      fade(0.412, 0.505);
      const temple = place === "ayodhya";
      if (temple) move("scale(.82)", "scale(.9)", 0.14, frame.lastElementChild);
      frame.querySelectorAll("." + s.doors + " i").forEach((leaf, index) => {
        const closed = temple ? "rotateY(0deg)" : "scaleX(1.005)";
        const open = temple ? `rotateY(${index === 0 ? 104 : -104}deg)` : "scaleX(.035)";
        track(leaf, [
          { offset: edge * 0.47, transform: closed, easing: "cubic-bezier(.35,0,.3,1)" },
          { offset: edge * 0.95, transform: open },
          { offset: 1 - edge * 0.95, transform: open, easing: "cubic-bezier(.7,0,.65,1)" },
          { offset: 1 - edge * 0.47, transform: closed },
        ]);
      });
      break;
    }
  }

  return {
    // Browsers without ViewTimeline scrub the same keyframes once per frame.
    scrub: timeline
      ? undefined
      : (progress: number) => {
          for (const animation of tracks) animation.currentTime = 1000 * progress;
        },
    cancel: () => tracks.forEach((track) => track.cancel()),
  };
}

import { isIllustrated, type IllustratedDesign } from "./heritage";
import { printCloth } from "../jaipur/indigo-scroll";
import type { ScrollPlace } from "./content";
import s from "./journey.module.css";

// The view timeline runs on the untransformed passage. Never read the moving
// card's bounds to position it again. A tall card has a longer reading interval.
type ViewConstructor = new (options: { subject: Element }) => AnimationTimeline;
const ease = "cubic-bezier(.33,0,.32,1)";
const release = "cubic-bezier(.68,0,.67,1)";

export function animatePassage(
  item: HTMLElement,
  place: ScrollPlace | IllustratedDesign,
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
  const closingMark = frame.querySelector("[data-farewell]");
  if (isIllustrated(place) && place !== "neel") {
    frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
      const d = i % 2 === 0 ? -1 : 1;
      move(
        "translate(" + d * 29 + "%,24%) rotate(" + d * 16 + "deg) scale(.68)",
        "translateY(-18%)",
        0.18 - 0.05 * i,
        photo,
      );
    });
  }
  switch (place) {
    case "neel":
      printCloth(frame, edge, track);
      break;
    case "shubh": {
      // Lift the letter as the gold thread unwinds from the seal.
      pin(0.63);
      fade(0.31, 0.61);
      const leaf = frame.querySelector("[data-leaf]");
      move(
        "perspective(1200px) translateY(45%) rotateX(-57deg)",
        "perspective(1200px) translateY(-40%) rotateX(48deg)",
        0.12,
        leaf,
      );
      move(
        "rotate(-145deg) scale(.22)",
        "rotate(100deg) scale(.4)",
        0.05,
        frame.querySelector("[data-seal]"),
      );
      track(frame.querySelector("[data-thread]"), [
        { offset: edge * 0.3, strokeDashoffset: 1 },
        { offset: edge * 0.95, strokeDashoffset: 0 },
        { offset: 1 - edge * 0.95, strokeDashoffset: 0 },
        { offset: 1 - edge * 0.3, strokeDashoffset: -1 },
      ]);
      move("scaleY(2.2)", "scaleY(1.8)", 0.13, frame.querySelector("[data-pocket]"));
      break;
    }
    case "sheesh": {
      // The mirror tiles catch the flame in sequence, then the writing appears.
      pin(0.92);
      fade(0.31, 0.63);
      const lines = frame.querySelector("[data-lines]");
      fade(0.46, 0.72, lines);
      move("translateY(8svh)", "translateY(-6svh)", 0.17, lines);
      frame.querySelectorAll("[data-mirror]").forEach((glass, i) => {
        const open = edge * (0.32 + i * 0.025);
        track(glass, [
          {
            offset: open,
            transform: "perspective(90px) rotateY(90deg) scale(.1)",
            opacity: 0.05,
            easing: ease,
          },
          { offset: open + edge * 0.38, transform: "none", opacity: 1 },
          { offset: 1 - open - edge * 0.38, transform: "none", opacity: 1, easing: release },
          {
            offset: 1 - open,
            transform: "perspective(90px) rotateY(-90deg) scale(.1)",
            opacity: 0.05,
          },
        ]);
      });
      move("scale(.32)", "scale(1.35)", 0.11, frame.querySelector("[data-window]"));
      track(frame.querySelector("[data-flame]"), [
        { offset: edge * 0.35, opacity: 0 },
        { offset: edge * 0.68, opacity: 1 },
        { offset: edge * 0.98, opacity: 0 },
        { offset: 1 - edge * 0.98, opacity: 0 },
        { offset: 1 - edge * 0.68, opacity: 1 },
        { offset: 1 - edge * 0.35, opacity: 0 },
      ]);
      break;
    }
    case "aks": {
      // A pair of enamel shutters pivots away from the glass.
      pin(0.84);
      fade(0.34, 0.57);
      const oval = frame.querySelector("[data-glass]");
      move(
        "translateX(" + side * 16 + "vw) scale(.52)",
        "translateX(" + side * -16 + "vw) scale(.47)",
        0.09,
        oval,
      );
      frame.querySelectorAll("[data-panel]").forEach((panel) => {
        track(panel, [
          { offset: edge * 0.46, transform: "perspective(420px) rotateY(0deg)", easing: ease },
          { offset: edge * 0.89, transform: "perspective(420px) rotateY(92deg)" },
          {
            offset: 1 - edge * 0.89,
            transform: "perspective(420px) rotateY(92deg)",
            easing: release,
          },
          { offset: 1 - edge * 0.46, transform: "perspective(420px) rotateY(0deg)" },
        ]);
      });
      track(frame.querySelector("[data-gleam]"), [
        { offset: edge * 0.57, opacity: 0, transform: "translateX(-55%)" },
        { offset: edge * 0.8, opacity: 1, transform: "translateX(-8%)" },
        { offset: edge, opacity: 0, transform: "translateX(66%)" },
      ]);
      fade(0.48, 0.76, frame.querySelector("[data-lines]"));
      break;
    }
    case "waqt": {
      // The SVG parent groups hold the real time while the hands wind.
      pin(0.82);
      fade(0.38, 0.61);
      move(
        "rotate(-125deg) translateY(66%)",
        "rotate(125deg) translateY(66%)",
        0.16,
        frame.querySelector("[data-dial]"),
      );
      move(
        "rotate(75deg) scale(.05)",
        "rotate(-75deg) scale(.15)",
        0.1,
        frame.querySelector("[data-inside]"),
      );
      move("rotate(-385deg)", "rotate(337deg)", 0.04, frame.querySelector("[data-minute]"));
      move("rotate(-58deg)", "rotate(62deg)", 0.04, frame.querySelector("[data-hour]"));
      move("rotate(-214deg)", "rotate(212deg)", 0, frame.querySelector("[data-star]"));
      move(
        "translateX(26vw) rotate(9deg)",
        "translateX(-26vw) rotate(-9deg)",
        0.14,
        frame.querySelector("[data-lines]"),
      );
      break;
    }
    case "first-print": {
      // The print slides down from the camera, then the emulsion clears.
      pin(0.5);
      fade(0.27, 0.55);
      const print = frame.querySelector("[data-leaf]");
      move(
        "translate(" + side * 46 + "vw,-21svh) rotate(" + side * 28 + "deg)",
        "translate(" + -side * 52 + "vw,-13svh) rotate(" + -side * 32 + "deg)",
        0.15,
        print,
      );
      track(frame.querySelector("[data-developer]"), [
        { offset: edge * 0.4, opacity: 1, easing: ease },
        { offset: edge * 0.94, opacity: 0 },
        { offset: 1 - edge * 0.94, opacity: 0 },
        { offset: 1 - edge * 0.4, opacity: 0.62 },
      ]);
      move("scaleY(.22)", "scaleY(.8)", 0.11, frame.querySelector("[data-print-photo]"));
      break;
    }
    case "qatra": {
      // A new drop reaches the water before the letters emerge.
      pin(0.87);
      fade(0.35, 0.6);
      const copy = frame.querySelector("[data-lines]");
      move("translateY(12svh) scaleY(.6)", "translateY(-8svh) scale(.91)", 0.12, copy);
      fade(0.42, 0.72, copy);
      frame.querySelectorAll("[data-ripple]").forEach((ring, i) => {
        const begin = edge * (0.25 + i * 0.115);
        track(ring, [
          { offset: begin, opacity: 0, transform: "scale(.02)", easing: "ease-out" },
          { offset: begin + 0.12, opacity: 0.86, transform: "scale(.7)" },
          { offset: begin + 0.34, opacity: 0.35, transform: "scale(1.45)" },
          { offset: begin + 0.58, opacity: 0, transform: "scale(2.2)" },
        ]);
      });
      frame.querySelectorAll<SVGGElement>("[data-band]").forEach((band) => {
        const d = Number(band.dataset.band);
        move(
          "translate(" + d * 79 + "px,-75px) rotate(" + d * 115 + "deg)",
          "translateY(-38px) scale(.4)",
          0.08,
          band,
        );
      });
      move(
        "translateY(-86px) scale(.25)",
        "translateY(38px)",
        0.02,
        frame.querySelector("[data-gem]"),
      );
      move(
        "translateY(50%) scale(.25)",
        "rotate(-14deg) scale(.75)",
        0.08,
        frame.querySelector("[data-lotus]"),
      );
      break;
    }
    case "rambagh": {
      // Twin brass rollers part over the painted paper.
      pin(0.9);
      fade(0.375, 0.56);
      const leaf = frame.querySelector("[data-leaf]");
      track(leaf, [
        { offset: edge * 0.34, clipPath: "inset(calc(49% - 4px) -8%)", easing: ease },
        { offset: edge * 0.86, clipPath: "inset(-4px -8%)" },
        { offset: 1 - edge * 0.86, clipPath: "inset(-4px -8%)", easing: release },
        { offset: 1 - edge * 0.34, clipPath: "inset(calc(49% - 4px) -8%)" },
      ]);
      // Match the paper edge to each roller, leaving just its 4px end caps exposed.
      const lift = (leaf?.clientHeight ?? height) * 0.49;
      frame.querySelectorAll("[data-bar]").forEach((rod, i) => {
        const y = lift * (i ? -1 : 1);
        track(rod, [
          { offset: edge * 0.34, transform: "translateY(" + y + "px)", easing: ease },
          { offset: edge * 0.86, transform: "none" },
          { offset: 1 - edge * 0.86, transform: "none", easing: release },
          { offset: 1 - edge * 0.34, transform: "translateY(" + y + "px)" },
        ]);
      });
      move(
        "rotate(-116deg) scale(.14)",
        "rotate(120deg) scale(.22)",
        0.028,
        frame.querySelector("[data-medallion]"),
      );
      fade(0.48, 0.78, frame.querySelector("[data-lines]"));
      break;
    }
    case "rosewater": {
      // A page swings about its outside edge and rests on the cream folio.
      pin(0.52);
      fade(0.25, 0.59);
      const turn = (d: number) =>
        "perspective(1320px) rotateY(" +
        d * 72 +
        "deg) translate(" +
        d * 11 +
        "vw,3svh) rotate(" +
        d * 6 +
        "deg)";
      move(turn(side), turn(-side), 0.13, frame.querySelector("[data-leaf]"));
      move(
        "translateY(-45%) scale(.35) rotate(-56deg)",
        "translateX(-40%) rotate(22deg)",
        0.05,
        frame.querySelector("[data-stamp]"),
      );
      const art = frame.querySelector("[data-printing]");
      move("translateY(57%) scale(.5)", "rotate(-7deg) scale(.85)", 0.055, art);
      fade(0.35, 0.73, art);
      break;
    }
    case "kashti": {
      // Keep the words moving with the boat, without pinning the horizon twice.
      pin(0.66);
      fade(0.37, 0.64);
      const travel = (d: number) =>
        "translate3d(" + d * 25 + "vw," + d * 4 + "svh,0) rotate(" + d * 3 + "deg)";
      move(travel(1), travel(-1), 0.18);
      move("rotate(-160deg)", "rotate(110deg)", 0.04, frame.querySelector("[data-compass]"));
      break;
    }
    case "bloom": {
      // Approach through the garden arch as the branches bow outward.
      pin(0.94);
      fade(0.4, 0.59);
      const arch = frame.querySelector("[data-leaf]");
      move("scale(.58) translateY(14svh)", "scale(1.48) translateY(-8svh)", 0.1, arch);
      frame.querySelectorAll("[data-branch]").forEach((branch) => {
        move("rotate(68deg) scale(.25)", "rotate(-36deg) scale(1.6)", 0.08, branch);
      });
      move("scaleY(.04)", "scale(.45)", 0.02, frame.querySelector("[data-bud]"));
      fade(0.44, 0.74, frame.querySelector("[data-lines]"));
      break;
    }

    case "rangoli": {
      // Lay colours outwards from the centre, then let the lettering settle.
      pin(0.94);
      fade(0.39, 0.59);
      frame.querySelectorAll<SVGGElement>("[data-orbit]").forEach((ring, i) => {
        const begin = edge * (0.32 + i * 0.067);
        const end = edge * (0.71 + i * 0.09);
        const angle = (i % 2 === 0 ? 1 : -1) * (115 - 12 * i);
        track(ring, [
          {
            offset: begin,
            transform: "rotate(" + angle + "deg) scale(.12)",
            opacity: 0,
            easing: ease,
          },
          { offset: end, transform: "none", opacity: 1 },
          { offset: 1 - end, transform: "none", opacity: 1, easing: release },
          { offset: 1 - begin, transform: "rotate(" + -angle + "deg) scale(1.65)", opacity: 0 },
        ]);
      });
      const imprint = frame.querySelector("." + s.folio)!.lastElementChild;
      move("scale(.61)", "scale(1.28)", 0.1, imprint);
      if (!closingMark) fade(0.46, 0.72, imprint);
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move("rotate(95deg) scale(.1)", "rotate(-56deg) scale(.5)", 0.23 - i * 0.086, photo);
      });
      break;
    }
    case "akash": {
      // Each lantern lifts the words below it, then recedes into the distance.
      pin(0.35);
      fade(0.1, 0.54);
      const sway = (x: number, h: number, z: number) =>
        "translate3d(" + side * x + "vw," + h + "svh,0) scale(" + z + ")";
      track(frame, [
        { offset: 0, transform: sway(-7, 23, 0.82), easing: "ease-out" },
        { offset: edge * 0.63, transform: sway(1.3, 2, 0.99), easing: "ease-in-out" },
        { offset: edge * 0.9, transform: "none" },
        { offset: 1 - edge * 0.9, transform: "none", easing: "ease-in-out" },
        { offset: 1, transform: sway(11, -17, 0.7) },
      ]);
      frame.querySelectorAll("[data-crest] svg").forEach((lamp, i) => {
        const drift = closingMark ? (i - 1) * 19 : 12;
        move(
          sway(drift, -14 - i * 3, 0.42) + " rotate(" + side * 15 + "deg)",
          sway(-drift, -12, 0.48),
          0.12 - i * 0.045,
          lamp,
        );
      });
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move(
          sway((i - 1) * 9, 18, 0.51),
          sway((1 - i) * 6, -15, 0.8),
          0.065 + (i === 1 ? 0.18 : 0),
          photo,
        );
      });
      break;
    }
    case "lotus": {
      // Open the two edges of the letter as the paper tips towards the reader.
      pin(0.88);
      fade(0.37, 0.59);
      const sheet = frame.querySelector("." + s.folio);
      move(
        "perspective(1050px) translateY(18svh) rotateX(52deg) scale(.8)",
        "perspective(1050px) translateY(-17svh) rotateX(-28deg) scale(.79)",
        0.1,
        sheet,
      );
      frame.querySelectorAll("[data-wing]").forEach((wing, i) => {
        const fold = "perspective(940px) rotateY(" + (i ? 109 : -109) + "deg)";
        track(wing, [
          { offset: edge * 0.42, transform: "none", opacity: 1, easing: ease },
          { offset: edge * 0.82, transform: fold, opacity: 0 },
          { offset: 1 - edge * 0.76, transform: fold, opacity: 0, easing: release },
          { offset: 1 - edge * 0.42, transform: "none", opacity: 1 },
        ]);
      });
      move(
        "translateY(12svh) rotate(-38deg) scale(.75)",
        "scale(.2)",
        0.06,
        frame.querySelector("[data-crest]"),
      );
      frame.querySelectorAll<SVGGElement>("[data-lobe]").forEach((petal) => {
        const angle = Number(petal.dataset.lobe);
        const open = "rotate(" + angle + "deg)";
        track(petal, [
          { offset: edge * 0.5, transform: "rotate(0deg)", easing: ease },
          { offset: edge * 0.95, transform: open },
          { offset: 1 - edge * 0.95, transform: open, easing: release },
          { offset: 1 - edge * 0.45, transform: "rotate(0deg)" },
        ]);
      });
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move(
          "rotate(" + (i - 1) * 25 + "deg) translateY(9svh)",
          "translateY(-5svh)",
          0.24 - i * 0.093,
          photo,
        );
      });
      break;
    }
    case "jashn": {
      // A single spark climbs, bursts and pulls the gilt rules apart.
      pin(0.81);
      fade(0.32, 0.56);
      const burst = frame.querySelector("[data-sun]");
      track(burst, [
        { offset: edge * 0.29, transform: "translateY(30svh) scale(.065)", easing: "ease-out" },
        { offset: edge * 0.54, transform: "scale(.18)", easing: ease },
        { offset: edge * 0.72, transform: "scale(1.35) rotate(45deg)", easing: "ease-in-out" },
        { offset: edge * 0.95, transform: "rotate(60deg)" },
        { offset: 1 - edge * 0.91, transform: "rotate(60deg)", easing: release },
        { offset: 1 - edge * 0.22, transform: "rotate(84deg) translateY(-12svh) scale(.2)" },
      ]);
      move("scaleX(.03)", "scaleX(.1)", 0.19, frame.querySelector("[data-spark-line]"));
      const text = frame.querySelector("." + s.folio)!.lastElementChild!;
      const lines = closingMark ? text.querySelectorAll(":scope > :not([data-crest])") : [text];
      lines.forEach((node, i) => {
        fade(0.44, 0.73 + i * 0.035, node);
        move("translateY(10svh) scale(.95)", "translateY(4svh) scale(.88)", 0.14 - i * 0.028, node);
      });
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move(
          "translateY(" + (i === 1 ? 26 : 13) + "svh) scale(.48)",
          "scale(.67)",
          0.06 + (i === 1 ? 0.15 : 0),
          photo,
        );
      });
      break;
    }
    case "mor": {
      // Pivot the garden arches from alternating sides. The feathers
      // unfurl from the brooch, with longer travel for the outer pair.
      pin(0.72);
      fade(0.25, 0.63);
      const arc = (direction: number) =>
        "perspective(1200px) translateX(" +
        direction * 34 +
        "vw) rotateY(" +
        direction * 63 +
        "deg) rotate(" +
        direction * 7 +
        "deg)";
      move(arc(side), arc(-side), 0.11, frame.querySelector("." + s.folio));
      frame.querySelectorAll<SVGGElement>("[data-quill]").forEach((quill) => {
        const angle = Number(quill.dataset.quill);
        const open = "rotate(" + angle + "deg)",
          closed = "rotate(" + angle * 0.05 + "deg) scale(.67)";
        const reveal = edge * (0.74 + Math.abs(angle) * 0.0034);
        track(quill, [
          { offset: edge * 0.32, transform: closed, easing: "cubic-bezier(.25,.02,.2,1.12)" },
          { offset: reveal, transform: open },
          { offset: 1 - reveal, transform: open, easing: release },
          { offset: 1 - edge * 0.32, transform: closed },
        ]);
      });
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move(
          "rotate(" + (i - 1) * 45 + "deg) translateY(6svh) scale(.25)",
          "scale(.88)",
          0.1 + i * 0.05,
          photo,
        );
      });
      break;
    }
    case "vinyl": {
      // The label travels around the turntable spindle. Its centre is
      // outside the text column on a wide screen.
      pin(0.98);
      fade(0.33, 0.58);
      const sheet = frame.querySelector("." + s.folio);
      const swing = (direction: number) =>
        "rotate(" + direction * 54 + "deg) translateY(" + direction * 18 + "svh) scale(.72)";
      track(sheet, [
        { offset: edge * 0.28, transform: swing(1), easing: "cubic-bezier(.34,.02,.25,1)" },
        { offset: edge * 0.91, transform: "none" },
        { offset: 1 - edge * 0.91, transform: "none", easing: release },
        { offset: 1 - edge * 0.28, transform: swing(-1) },
      ]);
      move("scaleX(.06)", "scaleX(.16)", 0.05, frame.querySelector("[data-grooves]"));
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        move("rotate(" + (145 - i * 34) + "deg)", "rotate(-78deg)", 0.1, photo);
      });
      if (closingMark) move("scaleY(.04)", "none", 0.03, closingMark);
      break;
    }
    case "rangrez": {
      // The paper pleats fan out from one brass pin. The inked paper
      // comes down at print scale as the centre flower appears.
      pin(0.9);
      fade(0.4, 0.575);
      const sheet = frame.querySelector("." + s.folio)!;
      const imprint = sheet.lastElementChild;
      move("scale(1.39) rotate(" + side * 8 + "deg)", "scale(.87)", 0.12, imprint);
      fade(0.485, 0.715, imprint);
      frame.querySelectorAll<SVGGElement>("[data-blade]").forEach((blade) => {
        const angle = Number(blade.dataset.blade);
        const folded = "rotate(" + side * 9 + "deg)";
        const open = "rotate(" + angle + "deg)";
        const land = edge * (0.8 + Math.abs(angle) * 0.0016);
        track(blade, [
          { offset: edge * 0.39, transform: folded, easing: ease },
          { offset: land, transform: open },
          { offset: 1 - land, transform: open, easing: release },
          { offset: 1 - edge * 0.39, transform: folded },
        ]);
      });
      frame.querySelectorAll("[data-blocks] div").forEach((flower, i) => {
        const land = edge * (0.67 + 0.1 * i);
        track(flower, [
          {
            offset: land - edge * 0.25,
            transform: "scale(.1) rotate(-45deg)",
            opacity: 0,
            easing: ease,
          },
          { offset: land, transform: "none", opacity: 1 },
          { offset: 1 - land, transform: "none", opacity: 1, easing: release },
          { offset: 1 - land + edge * 0.25, transform: "scale(.24)", opacity: 0 },
        ]);
      });
      if (closingMark) move("rotate(-170deg) scale(.15)", "none", 0.015, closingMark);
      break;
    }
    case "champaa": {
      // The garland falls first. Each bronze bell lags, overshoots
      // and settles on its chain before the guest reads the next line.
      pin(0.22);
      fade(0.15, 0.56);
      move("translateY(12svh)", "translateY(-9svh)", 0.13);
      move("translateY(-28svh)", "translateY(-12svh)", 0.11, frame.querySelector("[data-garland]"));
      frame.querySelectorAll("[data-chime]").forEach((bell, i) => {
        const direction = i ? 1 : -1;
        const angle = (a: number) => "rotate(" + a * direction + "deg)";
        track(bell, [
          { offset: edge * 0.16, transform: angle(42), easing: "ease-in-out" },
          { offset: edge * 0.5, transform: angle(-21), easing: "ease-in-out" },
          { offset: edge * 0.74, transform: angle(8), easing: "ease-in-out" },
          { offset: edge * 0.96, transform: "none" },
          { offset: 1 - edge * 0.96, transform: "none", easing: "ease-in-out" },
          { offset: 1 - edge * 0.32, transform: angle(-34) },
        ]);
      });
      frame.querySelectorAll("[data-jasmine] div").forEach((flower, i) => {
        move(
          "translateY(" + (-24 - 12 * Math.abs(i - 2)) + "svh) rotate(94deg)",
          "translateX(" + (i - 2) * 4 + "vw) rotate(-64deg)",
          0.08 + i * 0.045,
          flower,
        );
      });
      if (closingMark) move("rotate(140deg) scale(.25)", "none", 0.04, closingMark);
      break;
    }
    case "chand": {
      // Petals rise off a reflected pool as its rings spread outwards.
      pin();
      const sheet = frame.querySelector("." + s.folio)!;
      fade(0.47, 0.75, sheet.lastElementChild);
      move(
        "translateY(9svh) scale(.9)",
        "translateY(-12svh) scale(1.04)",
        0.1,
        sheet.lastElementChild,
      );
      const lily = frame.querySelector("[data-lily]");
      if (lily) fade(0.46, 0.65, lily);
      frame.querySelectorAll<SVGGElement>("[data-petal]").forEach((petal) => {
        const angle = Number(petal.dataset.petal);
        const folded = "rotate(" + angle * 0.08 + "deg) scale(.45)";
        const open = "rotate(" + angle + "deg)";
        const land = edge * (0.81 + Math.abs(angle) * 0.0018);
        track(petal, [
          { offset: edge * 0.41, transform: folded, easing: ease },
          { offset: land, transform: open },
          { offset: 1 - land, transform: open, easing: release },
          { offset: 1 - edge * 0.41, transform: folded },
        ]);
      });
      frame.querySelectorAll("[data-ripple] i").forEach((ring, i) => {
        const start = edge * (0.2 + i * 0.12);
        track(ring, [
          { offset: start, transform: "scale(.08)", opacity: 0 },
          { offset: start + 0.09, transform: "scale(.48)", opacity: 0.9 },
          { offset: start + 0.32, transform: "scale(1.4)", opacity: 0.33 },
          { offset: start + 0.46, transform: "scale(1.9)", opacity: 0 },
        ]);
      });
      break;
    }
    case "patang": {
      // Each gust sends the next message along a shallow S curve.
      pin(0.4);
      fade(0.12, 0.51);
      const bank = (x: number, y: number, a: number) =>
        "translate3d(" + side * x + "vw," + y + "svh,0) rotate(" + side * a + "deg)";
      track(frame, [
        { offset: 0, transform: bank(-54, 22, -16), easing: "ease-out" },
        { offset: edge * 0.56, transform: bank(5, 2, 4), easing: "ease-in-out" },
        { offset: edge * 0.94, transform: "none" },
        { offset: 1 - edge * 0.94, transform: "none", easing: "ease-in-out" },
        { offset: 1 - edge * 0.56, transform: bank(-5, -1, -3), easing: "ease-in" },
        { offset: 1, transform: bank(54, -22, 15) },
      ]);
      move(
        "translate3d(-64vw,27svh,0) rotate(-55deg)",
        "translate3d(34vw,-32svh,0) rotate(32deg)",
        0.02,
        frame.querySelector("[data-flying]"),
      );
      if (closingMark)
        closingMark.querySelectorAll("svg").forEach((kite, i) => {
          move(
            "translate3d(" + (i ? -1 : 1) * 45 + "vw,22svh,0) rotate(" + (i ? -40 : 40) + "deg)",
            "none",
            0.05,
            kite,
          );
        });
      break;
    }
    case "ganga": {
      if (closingMark) move("translateY(8svh) scale(.18)", "none", 0.025, closingMark);
      // A halo rises from the ghat first. The lettering catches its light.
      pin(0.8);
      fade(0.47, 0.77);
      move("translateY(22svh) scale(.86)", "translateY(-10svh) scale(1.05)", 0.07);
      const halo = frame.querySelector('[data-trim="aura"]');
      move("rotate(-55deg) scale(.3)", "rotate(45deg) scale(1.45)", 0.025, halo);
      const details = frame.querySelector("h2, h3, ." + s.clock + " div");
      move("translateY(2rem)", "translateY(-1rem)", 0.06, details);
      break;
    }
    case "postcard": {
      if (closingMark) move("translate3d(-51vw,35svh,0) rotate(-28deg)", "none", 0.01, closingMark);
      // Turn a postcard over its long edge. The postmark lands on the paper last.
      pin(0.94);
      fade(0.35, 0.55);
      const turn = (sign: number) =>
        "perspective(1450px) translateY(" +
        sign * 26 +
        "svh) rotateX(" +
        sign * 82 +
        "deg) rotateZ(" +
        sign * side * 9 +
        "deg)";
      track(frame, [
        { offset: 0, transform: turn(1) },
        { offset: edge * 0.36, transform: turn(1), easing: ease },
        { offset: edge * 0.9, transform: "none" },
        { offset: 1 - edge * 0.9, transform: "none", easing: release },
        { offset: 1 - edge * 0.36, transform: turn(-1) },
      ]);
      const stamp = frame.querySelector('[data-trim="postmark"]');
      track(stamp, [
        { offset: edge * 0.69, opacity: 0, transform: "scale(1.8) rotate(12deg)" },
        { offset: edge * 0.82, opacity: 1, transform: "scale(.96) rotate(-4deg)" },
        { offset: edge * 0.88, opacity: 1, transform: "none" },
      ]);
      break;
    }
    case "konkan": {
      if (closingMark) move("translateY(5rem) scale(.72)", "none", 0.05, closingMark);
      // A crest crosses the sheet as it floats ashore. It leaves the
      // reading area completely before the calendar or reply can be tapped.
      pin(0.28);
      fade(0.12, 0.6);
      move(
        "translateX(" + side * 8 + "vw) rotate(" + side * 4 + "deg)",
        "translateX(" + side * -6 + "vw) rotate(" + side * -3 + "deg)",
      );
      const tide = frame.querySelector('[data-trim="tide"]');
      track(tide, [
        { offset: 0, transform: "translate3d(-12%,-60svh,0)", opacity: 0 },
        { offset: edge * 0.26, transform: "translate3d(-10%,-48svh,0)", opacity: 0 },
        {
          offset: edge * 0.47,
          transform: "translate3d(-3%,-16svh,0)",
          opacity: 0.98,
          easing: "ease-out",
        },
        { offset: edge * 0.84, transform: "translate3d(10%,42svh,0)", opacity: 0 },
      ]);
      frame.querySelectorAll("." + s.gallery + " [data-photo]").forEach((photo, i) => {
        move(
          "translateY(" + (16 + i * 12) + "svh)",
          "translateY(" + (-45 + i * 12) + "svh)",
          0.11,
          photo,
        );
      });
      break;
    }
    case "nilgiri": {
      if (closingMark) move("translateY(1rem) rotate(18deg)", "none", 0.03, closingMark);
      // Two successive ridges in the mist, with the foreground branch
      // coming into focus from the opposite side of the valley.
      pin(0.56);
      fade(0.29, 0.72);
      move(
        "translate3d(" + side * 36 + "vw,9svh,0)",
        "translate3d(" + side * 36 + "vw,-9svh,0)",
        0.09,
      );
      move(
        "translateX(" + side * -13 + "vw) rotate(-55deg) scale(.6)",
        "rotate(38deg)",
        0.03,
        frame.querySelector('[data-trim="sprig"]'),
      );
      break;
    }
    case "malabar": {
      if (closingMark) move("rotate(-120deg) scale(.12)", "none", 0.02, closingMark);
      // Each kasavu border opens like a pleat. Keep the underlying sheet flat.
      pin();
      fade(0.455, 0.54);
      const fabric = frame.querySelector("." + s.folio)!;
      move("scale(.87)", "scale(.91)", 0.1, fabric);
      fabric.querySelectorAll('[data-trim="weave"] i').forEach((fold, i) => {
        const shut = "rotateY(0deg) scaleX(1.005)";
        const open = "rotateY(" + (i ? -82 : 82) + "deg) scaleX(.18)";
        const half = "rotateY(" + (i ? -52 : 52) + "deg) scaleX(.86)";
        track(fold, [
          { offset: edge * 0.49, transform: shut, easing: "ease-in" },
          { offset: edge * 0.66, transform: half, easing: "ease-out" },
          { offset: edge * 0.93, transform: open },
          { offset: 1 - edge * 0.93, transform: open, easing: "ease-in" },
          { offset: 1 - edge * 0.66, transform: half, easing: "ease-out" },
          { offset: 1 - edge * 0.49, transform: shut },
        ]);
      });
      break;
    }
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
    case "ayodhya": {
      // The gates open only once, before darshan. Scrub the artwork independently
      // so guests can read and tap straight through the spaces between sections.
      const find = (selector: string) => frame.querySelector(selector);
      const rise = (node: Element | null, start: string, delay = 0) => {
        track(node, [
          {
            offset: edge * delay,
            transform: start,
            opacity: 0.35,
            easing: "cubic-bezier(.22,.65,.3,1)",
          },
          { offset: edge * (delay + 0.55), transform: "none", opacity: 1 },
        ]);
      };
      track(find("." + s.templeSteps), [
        { transform: "scale(1.06)" },
        { transform: "none", offset: 0.5 },
        { transform: "scale(1.14)" },
      ]);
      frame.querySelectorAll("." + s.clock + " span").forEach((digit, i) => {
        rise(digit, "translateY(1.5rem)", 0.26 + 0.05 * i);
      });
      track(find("[data-rays]"), [
        { offset: 0, transform: "rotate(-38deg) scale(.4)", opacity: 0 },
        { offset: edge * 0.82, transform: "none", opacity: 1 },
        { offset: 1, transform: "rotate(26deg)" },
      ]);
      rise(picture, "translateY(2rem) scale(.9)");
      rise(find("." + s.portrait), "scale(.72)", 0.12);
      frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
        rise(photo, `translate(${(1 - i) * 24}%,18%) rotate(${(1 - i) * 9}deg)`, 0.14 + 0.09 * i);
      });
      rise(
        find("." + s.venue + " svg, ." + s.photos + " svg"),
        "translateY(-1rem) scale(.6)",
        0.12,
      );
      rise(find("." + s.contact + " h3, footer h2"), "translateY(1.3rem)", 0.2);
      break;
    }
    case "khatu": {
      pin();
      fade(0.412, 0.505);
      frame.querySelectorAll("." + s.doors + " i").forEach((leaf) => {
        const closed = "scaleX(1.005)";
        const open = "scaleX(.035)";
        track(leaf, [
          {
            offset: edge * 0.47,
            transform: closed,
            easing: "cubic-bezier(.35,0,.3,1)",
          },
          { offset: edge * 0.95, transform: open },
          {
            offset: 1 - edge * 0.95,
            transform: open,
            easing: "cubic-bezier(.7,0,.65,1)",
          },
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

// One continuous 3D animation of 24 individually hinged petals. Each sheet
// holds 3 x 4 transparent frames, rendered at 30 fps against the same waterline.
const sheets = Array.from(
  { length: 12 },
  (_, index) => `/images/invitation-templates/qatra/bloom-${index}.webp`,
);
const cellWidth = 704,
  cellHeight = 432,
  cellCount = 12;
const lastFrame = sheets.length * cellCount - 1;
const unfoldAt = 2.12;
export const bloomDuration = unfoldAt + lastFrame / 30 + 0.26;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => {
  const v = clamp(t);
  return v * v * (3 - 2 * v);
};
type Ink = CanvasRenderingContext2D;

// Keep a short lookahead, not the entire uncompressed animation, in memory.
export function prepareBloom() {
  const frames = new Map<number, HTMLImageElement>();
  const pending = new Map<number, Promise<void>>();
  function load(n: number) {
    if (n >= sheets.length || frames.has(n)) return Promise.resolve();
    const current = pending.get(n);
    if (current) return current;
    const img = new Image();
    img.src = sheets[n];
    const work = img
      .decode()
      .then(() => {
        frames.set(n, img);
      })
      .finally(() => pending.delete(n));
    pending.set(n, work);
    return work;
  }
  const ready = Promise.all([load(0), load(sheets.length - 1)]);
  const missing = new Set<number>();
  let held: { texture: HTMLImageElement; index: number } | undefined;
  let previous = -1;
  function buffer(n: number) {
    for (let i = n; i < n + 3; i++) {
      if (i < sheets.length && !frames.has(i) && !pending.has(i) && !missing.has(i))
        void load(i).catch(() => missing.add(i));
    }
    if (n === previous) return;
    previous = n;
    for (const i of frames.keys()) {
      if (i > 0 && i < n && i !== sheets.length - 1) frames.delete(i);
    }
  }
  const frameAt = (t: number) => Math.min(lastFrame, Math.max(0, Math.floor((t - unfoldAt) * 30)));
  function available(t: number) {
    const sheet = Math.floor(frameAt(t) / cellCount);
    buffer(sheet);
    return frames.has(sheet) || missing.has(sheet);
  }
  function draw(c: Ink, t: number, clock: number) {
    const current = frameAt(t);
    const loaded = frames.get(Math.floor(current / cellCount));
    if (loaded && held?.index !== current) held = { texture: loaded, index: current };
    // A failed request for a middle sheet should not make the lotus vanish.
    if (!held) return;
    const { texture, index } = held;
    const rise = ease((t - 0.88) / 1.67);
    if (rise <= 0) return;
    const x = 464;
    const bob = Math.sin(clock * 1.85) * 2.4 * ease((t - 2.3) / 0.75);
    const y = 1205 + bob;
    const opening = index / lastFrame;
    const sx = (index % 3) * cellWidth,
      sy = Math.floor((index % cellCount) / 3) * cellHeight;
    const w = 880,
      h = 540;
    const top = y - 480 + 412 * (1 - rise) - Math.sin(rise * Math.PI) * 8;
    const line = y - top;
    const shadow = rise * (0.41 + 0.59 * ease(opening * 1.6));
    c.save();
    c.translate(x, y);
    c.scale(1, 0.15);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 421);
    shade.addColorStop(0, "#15090c");
    shade.addColorStop(0.61, "#2b101096");
    shade.addColorStop(1, "#220b0900");
    c.globalAlpha = shadow;
    c.fillStyle = shade;
    c.fillRect(-421, -421, 842, 842);
    c.restore();

    // Reflect only the part above the surface. Each strip catches a different
    // moving wave and disappears into the dark foreground.
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 224; i += 4) {
      const offset = i * 1.75;
      if (offset + 8 >= line) break;
      const f = Math.sin(0.14 * i + clock * 3.8) + 0.46 * Math.sin(0.89 * i - clock * 5.1);
      const shake = (5 + i * 0.071) * f;
      c.globalAlpha = (0.38 + 0.14 * f) * (1 - i / 224) ** 1.5;
      c.drawImage(
        texture,
        sx,
        sy + (line - offset - 8) * 0.8,
        cellWidth,
        5.6,
        x - w / 2 + shake,
        y + i,
        w,
        4.4,
      );
    }
    c.restore();
    // Rippling water occludes the base of the emerging bud.
    c.save();
    c.beginPath();
    c.moveTo(0, 600);
    c.lineTo(940, 600);
    for (let u = 940; u >= 0; u -= 5) {
      c.lineTo(
        u,
        y + 1.45 * Math.sin(u * 0.085 + clock * 4) + 1.25 * Math.sin(u * 0.024 - clock * 3),
      );
    }
    c.closePath();
    c.clip();
    c.drawImage(texture, sx, sy, cellWidth, cellHeight, x - w / 2, top, w, h);
    c.restore();
  }
  return { ready, available, draw };
}

// Trace the foreground so the wrist and attar wand can withdraw from the
// uninterrupted lake view. The same lake remains behind the entire bloom.
export function prepareWand(img: HTMLImageElement) {
  const hand = new Path2D(
    "M418 685 Q423 670 436 651 L447 620 Q466 589 472 561 L515 535 Q528 512 548 520 Q563 516 578 502 Q588 491 604 498 Q702 552 751 560 Q765 538 780 542 Q789 532 803 542 L829 528 L858 522 L942 491 L942 824 Q914 788 856 693 Q834 714 799 696 Q789 704 779 696 Q748 696 743 654 Q674 667 625 655 Q590 656 485 695 L479 706 L485 728 L481 750 Q496 776 481 790 L466 977 L463 977 L449 805 Q436 778 444 751 Q438 737 452 705 L445 684 Q435 687 418 685 Z M505 644 L531 616 L559 605 L590 612 L560 626 Q536 630 505 644 Z M777 652 L796 650 L789 676 Z",
  );
  // Only the area behind the moving hand needs a backing layer. Extend the
  // adjoining sky and mountain ridge behind it once before starting motion.
  const pad = document.createElement("canvas");
  pad.width = 940;
  pad.height = 1030;
  const bg = pad.getContext("2d");
  if (bg) {
    // Keep the ridge at its original height. Only the thin line concealed by
    // the glass wand and the sky behind the moving sleeve need to be filled.
    bg.drawImage(img, 179, 460, 206, 247, 390, 460, 550, 271);
    bg.drawImage(img, 505, 715, 277, 116, 820, 718, 162, 127);
    bg.drawImage(img, 505, 720, 66, 88, 420, 700, 85, 96);
    bg.drawImage(img, 494, 791, 44, 223, 437, 790, 55, 223);
    // Feather the boundary around the hand, keeping the horizon uninterrupted.
    const mask = document.createElement("canvas");
    mask.width = pad.width;
    mask.height = pad.height;
    const matte = mask.getContext("2d");
    if (matte) {
      matte.shadowColor = "#000";
      matte.shadowBlur = 14;
      matte.fill(hand);
      matte.lineWidth = 13;
      matte.lineJoin = "round";
      matte.stroke(hand);
      matte.beginPath();
      matte.ellipse(464, 994, 16, 21, 0, 0, Math.PI * 2);
      matte.fill();
      bg.globalCompositeOperation = "destination-in";
      bg.drawImage(mask, 0, 0);
    }
  }
  return (c: Ink, t: number) => {
    const k = ease((t - 0.25) / 1.51);
    c.drawImage(pad, 0, 0);
    if (k >= 1) return;
    c.save();
    c.translate(545 * k, -195 * Math.sin(1.55 * k));
    c.translate(718, 595);
    c.rotate(0.16 * k);
    c.translate(-718, -595);
    c.clip(hand, "evenodd");
    c.drawImage(img, 0, 0, 940, 1674);
    c.restore();
  };
}

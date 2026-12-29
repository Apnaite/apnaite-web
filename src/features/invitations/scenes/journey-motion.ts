import { paintBaraat } from "./baraat-motion";
import type { ScrollPlace } from "./content";

type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const fract = (n: number) => n - Math.floor(n);
const seed = (i: number) => fract(Math.sin(i * 374.12 + 17) * 43758.5453);

// Stable positions and depths, shared by the different scenes. The initial
// phase stays independent of the scroll speed and the display refresh rate.
const particles = Array.from({ length: 112 }, (_, i) => ({
  x: seed(i),
  z: seed(i + 54),
  offset: seed(i + 90),
}));
const sparks = Array.from({ length: 66 }, (_, i) => {
  const distance = 0.25 + 0.75 * seed(i + 3);
  return { x: Math.cos(i * 2.4) * distance, y: Math.sin(i * 2.4) * distance };
});
const sparkColors = ["#f9c87c", "#ffdcc7", "#efa7a2", "#bfdbe9"];

function oval(c: Pen, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fill();
}
function line(c: Pen, x: number, y: number, x2: number, y2: number, color: string, size = 1) {
  c.strokeStyle = color;
  c.lineWidth = size;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
}

// The warm halo and terracotta bowl are identical for every diya. Rasterize
// them at high resolution once, keeping the flame and reflections live.
function makeLight(bowl: boolean) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 144;
  const c = sprite.getContext("2d")!;
  c.setTransform(2, 0, 0, 2, 72, 72);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 36);
  g.addColorStop(0, "#ffdf9ed9");
  g.addColorStop(0.38, "#fbb25466");
  g.addColorStop(1, "#f69c4e00");
  c.fillStyle = g;
  c.fillRect(-36, -36, 72, 72);
  if (bowl) {
    c.beginPath();
    c.moveTo(-13, 6);
    c.bezierCurveTo(-9, 17, 10, 16, 13, 6);
    c.fillStyle = "#843c25";
    c.fill();
    oval(c, 0, 6, 13, 2, "#df8e4b");
    oval(c, 0, 6, 10, 1.1, "#ffdd8c");
  }
  return sprite;
}
let lamp: HTMLCanvasElement | undefined;
let halo: HTMLCanvasElement | undefined;

function glow(c: Pen, x: number, y: number, r: number) {
  c.drawImage((halo ??= makeLight(false)), x - r, y - r, r * 2, r * 2);
}

function diya(c: Pen, x: number, y: number, size: number, t: number) {
  c.drawImage((lamp ??= makeLight(true)), x - 36 * size, y - 44 * size, 72 * size, 72 * size);
  const sway = 0.18 * Math.sin(3.1 * t) + 0.065 * Math.sin(6.7 * t);
  const height = (6.8 + 0.5 * Math.sin(5 * t) + 0.3 * Math.cos(8.3 * t)) * size;
  oval(c, x + sway * height, y - size - height, 2.9 * size, height, "#ffba59", sway);
  oval(c, x, y - 6 * size, 1.5 * size, 4 * size, "#fff7d1");
}
function train(c: Pen, w: number, h: number, t: number, p: number) {
  const scale = Math.min(1.45, w / 360),
    y = h - 27;
  const x = fract(t * 0.031 + p * 0.5) * (w + 430 * scale) - 90 * scale;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  for (let i = 0; i < 4; i++) {
    const a = -i * 85;
    if (x + (a + 5) * scale < 0 || x + (a - 83) * scale > w) continue;
    c.fillStyle = "#0c3029";
    c.fillRect(a - 78, -39, 78, 33);
    c.fillStyle = "#c69651";
    c.fillRect(a - 81, -42, 84, 4);
    c.fillRect(a - 78, -13, 78, 2);
    for (let j = 0; j < 5; j++) c.fillRect(a - 71 + j * 14, -33, 8, 14);
    for (const dx of [-63, -15]) {
      oval(c, a + dx, -2, 10, 10, "#351f18");
      oval(c, a + dx, -2, 7, 7, "#c3914e");
      c.beginPath();
      for (let n = 0; n < 3; n++) {
        const k = x / scale / 10 + (n * tau) / 3;
        c.moveTo(a + dx, -2);
        c.lineTo(a + dx + 7 * Math.cos(k), -2 + 7 * Math.sin(k));
      }
      c.strokeStyle = "#33241c";
      c.lineWidth = 2;
      c.stroke();
    }
  }
  c.fillStyle = "#182e29";
  c.fillRect(0, -28, 51, 22);
  c.fillRect(31, -48, 10, 24);
  c.fillStyle = "#db9c4a";
  c.fillRect(28, -49, 16, 5);
  c.fillRect(0, -20, 51, 2);
  oval(c, 23, -2, 11, 11, "#201b17");
  oval(c, 23, -2, 7, 7, "#ba8040");
  glow(c, 51, -19, 31);
  oval(c, 51, -19, 4, 4, "#fff7be");
  for (let i = 0; i < 16; i++) {
    const q = fract(t * 0.43 + i / 16);
    c.globalAlpha = 0.23 * (1 - q);
    oval(
      c,
      36 - 80 * q + 6 * q * Math.sin(t * 1.8 + q * 8),
      -53 - q * 64,
      3 + 15 * q,
      4 + 10 * q,
      "#fff5dd",
    );
  }
  c.restore();
  line(c, 0, y + 8 * scale, w, y + 8 * scale, "#daa556", 2);
}
function boat(c: Pen, w: number, h: number, t: number, p: number) {
  c.beginPath();
  for (let i = 0; i < 58; i++) {
    const { x, z, offset } = particles[i];
    const shimmer = t * 1.6 + offset * tau;
    const left = fract(x + t * (0.004 + z * 0.006)) * (w + 30) - 30;
    const top = h * (0.82 + z * 0.18) + 0.8 * Math.sin(shimmer);
    c.moveTo(left, top);
    c.lineTo(left + (10 + 5 * Math.cos(shimmer)) * (0.5 + offset), top);
  }
  c.strokeStyle = "#ffdeab50";
  c.lineWidth = 1.15;
  c.stroke();
  c.save();
  c.translate((0.5 + 0.31 * Math.sin(t * 0.19 + p * 4.5)) * w, h - 55 + 3 * Math.sin(t * 1.35));
  c.rotate(0.032 * Math.sin(t * 1.35 + 0.7));
  c.fillStyle = "#542414";
  c.beginPath();
  c.moveTo(-84, -10);
  c.quadraticCurveTo(0, 12, 90, -16);
  c.lineTo(60, 8);
  c.lineTo(-54, 9);
  c.fill();
  for (const x of [-40, 29]) line(c, x, -2, x, -32, "#efba65", 3);
  c.fillStyle = "#9e482c";
  c.beginPath();
  c.moveTo(-53, -30);
  c.quadraticCurveTo(-10, -64, 44, -30);
  c.fill();
  line(c, -53, -30, 44, -30, "#f4c779", 3);
  for (let i = -3; i <= 2; i++) {
    glow(c, i * 14, -25, 14);
    oval(c, i * 14, -25, 2, 3, "#fff2b6");
  }

  for (let i = 0; i < 4; i++) {
    const drift = 4 * Math.sin(t * 1.45 + i);
    c.globalAlpha = 0.52 - i * 0.1;
    line(c, -44 + drift + i * 6, 14 + 4 * i, 50 + drift - i * 10, 14 + 4 * i, "#ffd99b", 1.5);
  }
  c.restore();
}

function fireworks(c: Pen, w: number, h: number, t: number, bloom: number) {
  c.lineWidth = 1.65;
  for (let i = 0; i < (bloom ? 7 : 4); i++) {
    const phase = t * 0.255 + i * 0.27,
      cycle = Math.floor(phase),
      q = fract(phase);
    const x = w * (0.06 + 0.88 * seed(cycle + i * 20)),
      y = h * (0.035 + 0.31 * seed(cycle + i * 18 + 1));
    const alpha = i < 4 ? 1 : bloom;
    if (q < 0.19) {
      const b = y + (h - y) * (1 - q / 0.19) ** 2;
      c.globalAlpha = alpha;
      line(c, x, b, x, b + 26, "#ffce87", 1.65);
      continue;
    }
    const age = (q - 0.19) / 0.81;
    const r = Math.min(w * 0.42, 205) * (1 - Math.exp(-4 * age));
    const fall = 104 * age * age;
    c.globalAlpha = alpha * (1 - age) ** 1.35;
    if (age < 0.15) {
      c.globalAlpha *= 1 - age / 0.15;
      glow(c, x, y, 22 + 180 * age);
      c.globalAlpha = alpha * (1 - age) ** 1.35;
    }
    // One stroke per burst instead of hundreds of individual paint calls.
    c.strokeStyle = sparkColors[i % 4];
    c.beginPath();
    for (const spark of sparks) {
      const dx = r * spark.x,
        dy = r * spark.y;
      c.moveTo(x + dx, y + dy + fall);
      c.lineTo(x + 0.9 * dx, y + 0.9 * dy + 0.91 * fall);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}

// Cache tiny painted details at double resolution. Only their transforms
// change as they drift down the two margins of the invitation.
type Flower = "temple" | "haveli" | "silk";
const flowers: Partial<Record<Flower, HTMLCanvasElement>> = {};
function blossom(kind: Flower) {
  const paper = document.createElement("canvas");
  paper.width = paper.height = 64;
  const c = paper.getContext("2d")!;
  c.setTransform(2, 0, 0, 2, 32, 32);
  if (kind === "silk") {
    const satin = c.createLinearGradient(-10, 10, 7, -11);
    satin.addColorStop(0, "#772038");
    satin.addColorStop(0.54, "#bd4564");
    satin.addColorStop(0.87, "#ee8b99");
    satin.addColorStop(1, "#ffe1c7");
    c.fillStyle = satin;
    c.fill(new Path2D("M-10 9C-14 -4 -8 -15 2 -10C9 -13 15 -8 13 -5Q7 8 -10 9Z"));
    c.fillStyle = "#9a2945";
    c.fill(new Path2D("M-10 9Q0 5 13 -5Q6 13 -10 9"));
  } else {
    const jasmine = kind === "temple";
    const petals = jasmine ? 7 : 5;
    for (let i = 0; i < petals; i++) {
      oval(
        c,
        0,
        -7,
        jasmine ? 3.4 : 5.3,
        7,
        jasmine ? "#fff9df" : i === 0 ? "#ffd587" : i === 1 ? "#e5693e" : "#b52c23",
      );
      c.rotate(tau / petals);
    }
    oval(c, 0, 0, 3.4, 3.4, "#eca346");
  }
  return paper;
}
function scatter(c: Pen, kind: Flower, w: number, h: number, t: number, finish: number) {
  const spr = (flowers[kind] ??= blossom(kind));
  const size = kind === "silk" ? 24 : 17;
  for (let i = 0; i < (finish ? 32 : 18); i++) {
    const dot = particles[i];
    const u = t * (0.027 + 0.047 * dot.z) + dot.offset;
    const turn = i + u * 8,
      y = fract(u) * (h + 60) - 30;
    const edge = Math.min(w * 0.117, 115) * dot.x + 12 * Math.sin(turn);
    const span = (0.42 + dot.z * 0.78) * size;
    c.save();
    c.translate(i % 2 ? edge : w - edge, y);
    c.rotate(turn);
    c.globalAlpha = (i < 18 ? 1 : finish) * (0.48 + 0.49 * dot.z);
    c.scale(0.59 + 0.4 * Math.cos(i + t * 1.55), 1);
    c.drawImage(spr, -span / 2, -span / 2, span, span);
    c.restore();
  }
}

let brass: HTMLCanvasElement | undefined;
function kuthuVilakku() {
  const paper = document.createElement("canvas");
  paper.width = 144;
  paper.height = 320;
  const c = paper.getContext("2d")!;
  c.setTransform(2, 0, 0, 2, 72, 316);
  const metal = c.createLinearGradient(-22, 0, 22, 0);
  metal.addColorStop(0, "#74310e");
  metal.addColorStop(0.34, "#eab74f");
  metal.addColorStop(0.46, "#ffed9c");
  metal.addColorStop(0.57, "#b36a2b");
  metal.addColorStop(1, "#673115");
  c.fillStyle = metal;
  c.fill(
    new Path2D(
      "M-26 0Q-29 -6 -12 -10L-5 -17L-3 -63Q-17 -65 -13 -70L-6 -82Q-19 -84 -26 -96L-4 -96L-2 -119L0 -127L2 -119L4 -96L26 -96Q19 -84 6 -82L13 -70Q17 -65 3 -63L5 -17L12 -10Q29 -6 26 0Z",
    ),
  );
  for (const y of [-10, -19, -58, -70, -78, -95, -107, -117]) {
    const r = y === -95 ? 27 : y === -10 ? 15 : y === -117 ? 5 : 9;
    c.beginPath();
    c.ellipse(0, y, r, 2.7, 0, 0, tau);
    c.fill();
    c.lineWidth = 0.7;
    c.strokeStyle = "#ffe099";
    c.stroke();
  }
  return paper;
}
function temple(c: Pen, w: number, h: number, t: number, finish: number) {
  const s = Math.min(1.25, w / 425, h / 690);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? w : 0, h);
    c.scale(side * s, s);
    c.translate(30, 0);
    c.drawImage((brass ??= kuthuVilakku()), -36, -158, 72, 160);
    for (const x of [-20, -9, 9, 20]) {
      const wave = Math.sin(4 * t + x) + 0.45 * Math.sin(6 * t + side * x);
      glow(c, x, -102, 20 + wave * 2);
      oval(c, x + wave, -102, 2.85, 7 + 0.8 * wave, "#ffad3f", wave * 0.16);
      oval(c, x, -100, 1.6, 4.7, "#fffadd");
    }
    // Incense curls rise and dissipate before reaching the invitation text.
    const smoke = c.createLinearGradient(0, -110, 0, -316);
    smoke.addColorStop(0, "#fff6d326");
    smoke.addColorStop(0.6, "#fff6d31e");
    smoke.addColorStop(1, "#fff6d300");
    for (let i = 0; i < 3; i++) {
      const wind = t * 0.8 + i * 0.43 + side;
      const dx = 18 * Math.sin(wind);
      c.beginPath();
      c.moveTo(13, -110);
      c.bezierCurveTo(55 + dx, -161, -26 + dx, -163, 26 - dx, -214);
      c.bezierCurveTo(64 - dx, -253, 22 + dx, -270, 40 + dx, -316);
      c.strokeStyle = smoke;
      c.lineWidth = 1.2 + i;
      c.stroke();
    }
    c.restore();
  }
  if (finish > 0) {
    c.globalAlpha = finish;
    for (let i = 1; i <= 7; i++) diya(c, (w * i) / 8, h - 10, 0.78, t + i);
    c.globalAlpha = 1;
  }
  scatter(c, "temple", w, h, t, finish);
}
function courtyard(c: Pen, w: number, h: number, t: number, finish: number) {
  const spans = Math.max(2, Math.ceil(w / 280)),
    span = w / spans;
  const depth = Math.min(h * 0.064, 54);
  for (let i = 0; i < spans; i++) {
    const sag = depth + 4 * Math.sin(0.8 * t + i);
    const left = i * span;
    c.beginPath();
    c.moveTo(left, 0);
    c.quadraticCurveTo(left + span / 2, sag * 2, left + span, 0);
    c.strokeStyle = "#693224be";
    c.lineWidth = 1.5;
    c.stroke();
    for (let j = 0; j < 9; j++) {
      const u = (j + 0.5) / 9;
      const y = 4 * u * (1 - u) * sag;
      const wave = Math.sin(1.3 * t + i + j * 0.64);
      const x = left + span * u;
      line(c, x, y, x + wave, y + 8, "#9c643b", 1.6);
      glow(c, x + wave, y + 11, 14 + wave * 4 + finish * 8);
      oval(c, x + wave, y + 11, 2.5, 4, "#fff5c4", -0.14 * wave);
    }
  }
  scatter(c, "haveli", w, h, t, finish);
}
let haze: HTMLCanvasElement | undefined;
function mist() {
  const paper = document.createElement("canvas");
  paper.width = 384;
  paper.height = 100;
  const c = paper.getContext("2d")!;
  c.setTransform(1.92, 0, 0, 0.5, 192, 50);
  const wash = c.createRadialGradient(0, 0, 0, 0, 0, 100);
  wash.addColorStop(0, "#fffefcc2");
  wash.addColorStop(1, "#c1d3ef00");
  c.fillStyle = wash;
  c.fillRect(-100, -100, 200, 200);
  return paper;
}
function alpine(c: Pen, w: number, h: number, t: number, finish: number) {
  const cloud = (haze ??= mist());
  for (let i = 0; i < 6; i++) {
    const a = i * 1.13 + t * 0.13;
    const x = w * (0.5 + 0.57 * Math.sin(a));
    const y = h * (0.895 + 0.04 * Math.sin(i + t * 0.26));
    c.globalAlpha = 0.32 + 0.18 * Math.cos(a) + finish * 0.18;
    c.drawImage(cloud, x - w * 0.42, y - h * 0.095, w * 0.84, h * 0.19);
  }
  // Nearby flakes float down through the upper sky and clear the text.
  c.beginPath();
  for (let i = 0; i < 46; i++) {
    const d = particles[i];
    const y = fract(t * (0.046 + 0.037 * d.z) + d.offset) * (h + 18) - 9;
    const x = w * d.x * 0.095 + 10 * Math.sin(i + t * 0.62);
    const px = i % 2 ? x : w - x;
    const radius = 0.8 + d.z * 1.7;
    c.moveTo(px + radius, y);
    c.arc(px, y, radius, 0, tau);
  }
  c.globalAlpha = 0.85;
  c.fillStyle = "#fdfcff";
  c.fill();
  // A gust lifts the powder at the bases of the ridges.
  for (let layer = 0; layer < 2; layer++) {
    c.beginPath();
    for (let i = 0; i < 48; i++) {
      const dot = particles[i + 48 * layer];
      const u = fract(dot.x + t * (0.047 + dot.z * 0.034));
      const x = u * (w + 20) - 10;
      const y = h * (1 - 0.23 * dot.offset + 0.036 * Math.sin(u * 9 + t * 0.62 + i));
      c.moveTo(x, y);
      c.lineTo(x + 1.8 + layer * 2, y + Math.sin(u * 7 + i));
    }
    c.globalAlpha = 0.53 + 0.33 * layer;
    c.strokeStyle = "#f8fdff";
    c.lineWidth = 1 + layer * 0.65;
    c.stroke();
  }
  c.globalAlpha = 1;
}
function ribbons(c: Pen, w: number, h: number, t: number, finish: number) {
  const breadth = Math.min(1.42, w / 415);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? w : 0, 0);
    c.scale(side * breadth, 1);
    const phase = t * 0.75 + side * 1.6;
    const amplitude = 24 + finish * 8;
    const wave = (u: number) => 5 + amplitude * Math.sin(u * 10 + phase);
    const edge = (u: number) => 17 * Math.cos(phase + u * 10 + 0.67) + 4;
    // A single strip reverses width around each fold, bringing the darker
    // reverse face in and out of view. Highlights travel down its length.
    const start = (-((phase + 0.67 + tau) % tau) * h) / 10;
    const shine = c.createLinearGradient(0, start, 0, start + (3 * tau * h) / 10);
    for (let i = 0; i < 3; i++) {
      shine.addColorStop(i / 3, "#f0a0aa");
      shine.addColorStop((i + 0.18) / 3, "#b64160");
      shine.addColorStop((i + 0.49) / 3, "#740d30");
      shine.addColorStop((i + 0.86) / 3, "#aa2e53");
    }
    shine.addColorStop(1, "#f0a0aa");
    c.beginPath();
    for (let i = 0; i <= 64; i++) {
      const u = i / 64;
      c.lineTo(wave(u) + edge(u), h * u);
    }
    for (let i = 64; i >= 0; i--) {
      const u = i / 64;
      c.lineTo(wave(u) - edge(u), h * u);
    }
    c.closePath();
    c.fillStyle = shine;
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = "#f7b99b";
    c.stroke();
    c.restore();
  }
  scatter(c, "silk", w, h, t, finish);
}

export function paint(
  c: Pen,
  place: ScrollPlace,
  w: number,
  h: number,
  t: number,
  p: number,
  finale: boolean,
) {
  // Keep most movement tied to elapsed time. Fast scrolls should only
  // nudge the wind, never fling particles through a full life cycle.
  const flow = t * 0.86 + p * 1.85;
  const finish = finale && p === 0 ? 1 : Math.max(0, Math.min(1, (p - 0.94) / 0.06));
  if (place === "saffron") return paintBaraat(c, w, h, t, p, finish);
  if (place === "temple") return temple(c, w, h, flow, finish);
  if (place === "haveli") return courtyard(c, w, h, flow, finish);
  if (place === "alpine") return alpine(c, w, h, flow, finish);
  if (place === "silk") return ribbons(c, w, h, flow, finish);
  if (place === "train") return train(c, w, h, t, p);
  if (place === "lake") return boat(c, w, h, t, p);
  if (place === "fort") return fireworks(c, w, h, t, finish);
  if (place === "jasmine") {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 10; x += 10)
        c.lineTo(
          x,
          h - 54 + k * 15 + 11 * Math.sin(x * 0.013 + flow + k) + 6 * Math.cos(x * 0.021 - flow),
        );
      c.lineTo(w, h);
      c.fillStyle = ["#70aba790", "#3f8989a0", "#174f58b0"][k];
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = "#fff7dfb0";
      c.stroke();
    }
  }
  if (place === "kedar") {
    for (let i = 0; i < 10; i++) {
      const depth = fract(i / 10 + flow * 0.06);
      c.globalAlpha = Math.min(1, depth * 12, (1 - depth) * 14);
      for (let side = -1; side <= 1; side += 2)
        diya(
          c,
          w / 2 + side * (w * 0.04 + depth * w * 0.46),
          h * (0.73 + 0.27 * depth ** 2),
          0.22 + depth * 1.35,
          t + i,
        );
    }
  }
  if (place === "ayodhya") {
    c.strokeStyle = "#ffcd8577";
    c.lineWidth = 1.5;
    // This canvas covers only the waterline, below the illuminated ghats.
    const lamps = Math.min(16, Math.ceil(w / 72));
    for (let i = 0; i < (finish ? lamps * 2 : lamps); i++) {
      const dot = particles[i];
      const x = fract(dot.x + flow * (0.005 + dot.z * 0.007)) * (w + 96) - 48,
        y = h - 20 - dot.offset * h * 0.56 + 2.4 * Math.sin(t * 1.16 + i);
      c.globalAlpha = i < lamps ? 1 : finish;
      diya(c, x, y, 1.15 - dot.offset * 0.64, t + i);
      c.beginPath();
      for (let j = 0; j < 7; j++) {
        const drift = 3 * Math.sin(t * 2.4 + i + j);
        const depth = y + 8 + j * 5;
        c.moveTo(x - 8 + j + drift, depth);
        c.lineTo(x + 8 + drift, depth);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
    return;
  }
  if (place === "lakshmi") {
    c.save();
    c.translate(w / 2, h - 10);
    const bloom = 0.5 + 0.5 * Math.sin(t * 0.7 + p * 3.5);
    for (let row = 0; row < 2; row++) {
      for (let i = -5; i <= 5; i++) {
        const angle = i * (0.23 + 0.055 * bloom);
        const len = (row ? 30 : 48) * (1 + finish * 0.42);
        oval(
          c,
          Math.sin(angle) * len,
          -Math.cos(angle) * len,
          14,
          len,
          row ? "#e99e9c" : "#b64b62",
          angle,
        );
        c.strokeStyle = "#fcd383";
        c.lineWidth = 1;
        c.stroke();
      }
    }
    c.restore();
  }
  const snow = place === "pine" || place === "kedar";
  const gold = place === "lakshmi";

  const petal = place === "jasmine" ? "#fff9dc" : place === "khatu" ? "#b73d58" : "#efa1a2";
  // Draw each depth plane in one pass. Far snow falls more slowly and
  // softly, while the foreground petals twist in the cross breeze.
  const base = snow ? 112 : 34;
  const count = !snow && finish ? 62 : base;
  for (let start = 0; start < count;) {
    const end = start === base ? count : start + base / 2;
    c.globalAlpha = start === 0 ? 0.56 : start === base ? finish * 0.88 : 0.88;
    c.beginPath();
    for (let i = start; i < end; i++) {
      const dot = particles[i];
      const z = dot.z * 0.5 + (start > 0 ? 0.5 : 0);
      const phase = flow * (0.035 + z * 0.063) + dot.offset;
      const x = dot.x * w + (12 + 21 * z) * Math.sin(phase * 8 + i);
      const y = fract(phase) * (h + 30) - 15;
      const r = 1 + z * (snow ? 2.55 : 6);
      if (snow) {
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, tau);
      } else {
        const angle = phase * 7 + i;
        const rx = gold ? r : r * (0.45 + 0.23 * Math.cos(t * 1.4 + i));
        const ry = gold ? r * (0.25 + 0.75 * Math.abs(Math.cos(t * 2.5 + i))) : r;
        c.moveTo(x + rx * Math.cos(angle), y + rx * Math.sin(angle));
        c.ellipse(x, y, rx, ry, angle, 0, tau);
      }
    }
    c.fillStyle = snow ? "#fffefa" : gold ? "#e9ad50" : petal;
    c.fill();
    if (gold) {
      c.lineWidth = 0.9;
      c.strokeStyle = "#fff1b0";
      c.stroke();
    }
    start = end;
  }
  c.globalAlpha = 1;
}

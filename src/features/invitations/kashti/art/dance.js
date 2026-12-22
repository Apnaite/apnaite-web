import { kashtiHead } from "./portraits";
// Kashti • two dancers on the lake terrace. One bar = 1.8 seconds.

const { sin, cos, abs, PI, hypot, sqrt, max, min, atan2 } = Math,
  tau = PI * 2;
const gold = "#f5ce79",
  cream = "#fff0b6",
  rust = "#81331f",
  red = "#b01f43",
  ink = "#3f211e",
  jadau = "#b68236",
  peacock = "#06435a";
const mix = (a, b, f) => a + (b - a) * f;
const ease = (x) => 0.5 - 0.5 * cos(PI * max(0, min(x, 1)));
const rosette = new Path2D();
for (let i = 0; i < 8; i++) {
  const a = (i * PI) / 4,
    x = sin(a),
    y = cos(a);
  rosette.moveTo(0, 0);
  rosette.quadraticCurveTo(0.62 * x - 0.31 * y, 0.62 * y + 0.31 * x, x, y);
  rosette.quadraticCurveTo(0.62 * x + 0.31 * y, 0.62 * y - 0.31 * x, 0, 0);
}
let c;
function paint(fill, stroke, lw = 0.4) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}
function line(x, y, xx, yy, s, lw = 0.45) {
  c.strokeStyle = s;
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.stroke();
}
function dot(x, y, r, f, ry = r, s, lw) {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, tau);
  paint(f, s, lw);
}
function flower(x, y, r, color = gold, center = red) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.fillStyle = color;
  c.fill(rosette);
  dot(0, 0, 0.235, center);
  c.restore();
}
function silk(x1, x2, ...colors) {
  const g = c.createLinearGradient(x1, 0, x2, 0);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function shape(fill, stroke, lw, ...pts) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i++) {
    const p = pts[i];
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  paint(fill, stroke, lw);
}
function leg(x, y, fx, fy, side, b, angle) {
  let kx = mix(x, fx, 0.46) + (b ? -1 : 1) * (1.4 + abs(fy) * 0.32),
    ky = mix(y, fy - 3, 0.5);
  if (!b) kx = min(kx, x + 5.5);
  const edge = b ? rust : "#a75739";
  for (let i = 0; i < 2; i++) {
    const col = i ? (b ? "#eda979" : "#fff0cf") : edge;
    line(x, y, kx, ky, col, i ? 7 : 8);
    line(kx, ky, fx, fy - 3, col, i ? 5.8 : 6.5);
  }
  c.save();
  c.translate(fx, fy - 3);
  c.rotate(-atan2(fx - kx, fy - 3 - ky));
  for (let j = 1; j <= 5; j++) {
    let v = -j * 1.56;
    shape(null, b ? gold : "#d68749", 0.39, -2.9, v, [0, v + 1.75, 2.9, v + 0.8]);
  }
  c.restore();
  c.save();
  c.translate(fx, fy);
  c.scale(side, 1);
  c.rotate(angle);
  shape(
    silk(-3, 10, "#a34a29", "#f4af60", "#ffdf9b"),
    ink,
    0.45,
    -3,
    -4,
    [1, -2, 4, -4],
    [5, -2, 9, -3, 10, -4],
    [10, 0.6, 5, 0, -3, -0.4],
    [-3, -4],
  );
  line(-3, -0.8, 8, -0.8, gold, 0.9);
  flower(4.2, -2.2, 1.65, red, gold);
  c.restore();
}
// Every embroidered panel is carried round the moving petticoat. The
// delayed hem catches up with the waist as the dancer leaves each spin.
function skirt(x, y, spin, speed, t) {
  c.save();
  c.translate(x, y);
  const wide = 31 + 17 * speed,
    lift = 6 * speed,
    drift = sin(t * 3.49 - 0.8) * 4 + speed * 3;
  const bottom = -y - 8 - lift;
  const pt = (a, v) => [
    sin(a) * (6 + (wide - 6) * v ** 1.5) + drift * v * v,
    v * (bottom - 5 + 5 * cos(a) + 2 * sin(a * 7 + t * 5) + sin(2 * a - t * 3) * 1.4),
  ];
  dot(drift, bottom - 4, wide, 6, "#702039", undefined, rust, 0.52);
  let start = -PI / 2,
    j = Math.floor(((start - spin) * 8) / PI);

  for (; j < Math.floor(((start - spin) * 8) / PI) + 10; j++) {
    let a = max(start, (j * PI) / 8 + spin),
      z = min(-start, ((j + 1) * PI) / 8 + spin);
    if (z <= a) continue;
    let f = (a + z) / 2;
    const strip = (low, high, color, s, lw) => {
      let mid = (low + high) / 2;
      shape(
        color,
        s,
        lw,
        ...pt(a, low),
        [...pt(f, low), ...pt(z, low)],
        [...pt(z, mid), ...pt(z, high)],
        [...pt(f, high), ...pt(a, high)],
        [...pt(a, mid), ...pt(a, low)],
      );
    };
    let l = pt(a, 1)[0],
      r = pt(z, 1)[0];
    strip(0, 1, silk(l, r, "#a93238", "#ef8754", "#ffbe68", "#bb443c"), rust, 0.58);
    strip(0.58, 0.855, silk(l, r, "#7e102d", "#d81846", "#9c1432"), gold, 0.68);
    strip(0.88, 0.985, red, gold, 0.65);
    strip(0.85, 0.88, cream, rust, 0.3);
    strip(0.522, 0.545, gold, rust, 0.3);
    strip(0.979, 0.997, gold, rust, 0.4);
    const span = r - l;
    if (span > 3) for (let m = 1; m < 5; m++) dot(...pt(mix(a, z, m / 5), 0.55), 0.42, cream);
    if (span > 2) {
      let pathCenter = pt(f, 0.714);
      c.save();
      c.translate(...pathCenter);
      c.scale(min(1, span / 13), 1);
      dot(0, 0, 4.8, "#e3414b", 5.74, gold, 0.35);
      flower(0, 0, 4.85, gold, cream);
      c.restore();
      for (const q of [0.32, 0.48, 0.93])
        flower(
          ...pt(f, q),
          min(q === 0.93 ? 2.5 : 2, span * 0.28),
          q === 0.93 ? gold : cream,
          rust,
        );
      for (let k = -1; k <= 1; k += 2) {
        const mark = pt(f + (z - a) * 0.32 * k, 0.936);
        dot(...mark, 0.73, cream);
      }
      line(...pt(a, 0.07), ...pt(a, 0.57), gold, 0.54);
    }
  }
  c.restore();
}
function stole(x, y, dx, dy, wave, width, b) {
  c.save();
  c.translate(x, y);
  const left = b ? "#841033" : "#cc6634",
    right = b ? "#ca2850" : "#ffe7a8";
  const u = dx * 0.42 + wave,
    v = dy * 0.66;
  let silhouette = (sz, color, edge, fat) => {
    shape(
      color,
      edge,
      fat,
      -sz,
      0,
      [u - sz, v, dx - sz, dy],
      [dx, dy + 3, dx + sz, dy],
      [u + sz, v, sz, 0],
      [-sz, 0],
    );
  };
  silhouette(width, silk(min(0, dx) - width, max(0, dx) + width, left, right, left), rust, 0.7);
  silhouette(width - 1, null, gold, 1.2);
  silhouette(width - 2, null, jadau, 0.52);
  for (let j = 1; j < 7; j++) {
    let f = j / 7;
    flower(
      2 * f * (1 - f) * u + dx * f * f,
      2 * f * (1 - f) * v + dy * f * f,
      width * 0.47,
      b ? gold : "#da5a39",
      b ? red : gold,
    );
  }
  c.restore();
}
function bodice(b, x, y, ax, ay, yaw, t) {
  const width = (b ? 8.7 : 11) * (1 - 0.25 * abs(sin(yaw))),
    waist = b ? 6 : 8;
  c.save();
  c.translate(x, y);
  c.rotate(atan2(ax - x, y - ay));
  let L = hypot(ax - x, y - ay),
    off = sin(yaw) * width * 0.65;
  const robe = b
    ? silk(-width, width, "#9a1532", "#f76b50", "#962040")
    : silk(-width, width, "#0b243a", "#175369", "#092134");
  if (!b) {
    let r = 14.8,
      dx = sin(3.49 * t - 0.85) * 2.3;
    shape(
      robe,
      ink,
      0.62,
      -waist,
      -3,
      [-12, 16, dx - r, 34],
      [dx, 37, dx + r, 34],
      [13, 15, waist, -3],
      [-waist, -3],
    );
    for (const [j, col, size] of [
      [34, gold, 0.72],
      [31, gold, 1.1],
      [32.7, rust, 0.4],
    ]) {
      shape(null, col, size, dx - r + 1, j, [dx, j + 2.7, dx + r - 1, j]);
    }
    line(off, -1, off + dx + 2, 34, gold, 0.53);
    for (let m = -2; m <= 2; m++) shape(null, jadau, 0.31, 5.3 * m, 30, [m * 3, 18, 3.7 * m, 1]);
    for (let i = 0; i < 5; i++)
      for (let k = -1; k <= 1; k++) {
        let q = 3 + i * 5.9;
        flower(
          k * (6 + i * 0.78) + (dx * q) / 34 + (i % 2 ? 1 : -1),
          q,
          2 + i * 0.39,
          i === 4 ? "#f67867" : "#dca95e",
          cream,
        );
      }
  }
  shape(
    robe,
    ink,
    0.52,
    -waist,
    1,
    [-waist, -L * 0.45, -width - 2, -L + 2],
    [-width, -L - 3, 0, -L - 2],
    [width, -L - 3, width + 2, -L + 2],
    [waist, -L * 0.45, waist, 1],
    [-waist, 1],
  );
  for (let j = -1; j <= 1; j++)
    for (let k = 0; k < 4; k++) flower(j * 5.3, -3 - k * 5.3, 2, gold, j === 0 ? red : cream);
  if (cos(yaw) > -0.24) {
    for (let j = 0; j < 3; j++) {
      shape(null, j === 1 ? gold : cream, 0.8, -width * 0.68, -L, [
        off,
        -L + 12 + j * 4,
        width * 0.68,
        -L,
      ]);
    }
    dot(off * 0.6, -L + 10, 1.55, peacock, 2.05, gold, 0.68);
  }
  line(-waist, -0.8, waist, -0.8, rust, 2.4);
  line(-waist, -0.8, waist, -0.8, gold, 1.4);
  if (b) {
    line(-6, -1, 6, -L + 1, rust, 4.8);
    line(-6, -1, 6, -L + 1, gold, 3.5);
    line(-6, -1, 6, -L + 1, red, 1.8);
    for (let i = 1; i < 7; i++) dot(mix(-6, 6, i / 7), mix(-1, -L + 1, i / 7), 0.62, cream);
  }
  c.restore();
}
// Solve the elbow from wrist and shoulder on the screen plane. Bending out
// as the dancers approach each other keeps the joined fingers registered.
function arm(b, x, y, tx, ty, side, joined, t, depth) {
  const len = max(0.01, hypot(tx - x, ty - y)),
    ux = (tx - x) / len,
    uy = (ty - y) / len;
  let bend = sqrt(max(0, 19 ** 2 - (len * 0.45) ** 2)) * (joined ? 0.79 : 0.74) * depth;
  const ex = x + (tx - x) * 0.47 - side * uy * bend,
    ey = y + (ty - y) * 0.47 + side * ux * bend;
  const handAngle = atan2(ty - ey, tx - ex),
    a = joined ? (b ? PI : 0) : handAngle;
  const wx = tx - cos(a) * 4,
    wy = ty - sin(a) * 4;
  function fabric(x1, y1, x2, y2, w1, w2, active) {
    const d = hypot(x2 - x1, y2 - y1);
    c.save();
    c.translate(x1, y1);
    c.rotate(atan2(y2 - y1, x2 - x1));
    const g = c.createLinearGradient(0, -w1, 0, w1);
    g.addColorStop(0, active ? (b ? "#ee6a4d" : "#1b5a6d") : "#ffdaa0");
    g.addColorStop(0.8, active ? (b ? "#9e1636" : "#10253b") : "#efad77");
    g.addColorStop(1, active ? ink : "#b46a47");
    shape(
      g,
      ink,
      0.43,
      0,
      -w1,
      [d, -w2],
      [d + w2 * 1.5, 0, d, w2],
      [0, w1],
      [-w1 * 1.42, 0, 0, -w1],
    );
    if (active) {
      for (let i = 1; i < d - 2; i += 4) flower(i, sin(i) * 0.95, 1.78, gold, "#e46853");
      line(d - 0.8, -w2, d - 0.8, w2, gold, 1.18);
      line(d - 2, -w2, d - 2, w2, jadau, 0.51);
    }
    c.restore();
  }
  fabric(x, y, ex, ey, b ? 3.5 : 4.5, b ? 2.68 : 3.6, !b);
  if (b) fabric(x, y, mix(x, ex, 0.65), mix(y, ey, 0.65), 3.7, 3.5, true);
  fabric(ex, ey, wx, wy, b ? 2.7 : 3.98, b ? 1.62 : 3.16, !b);
  if (b) {
    c.save();
    c.translate(wx, wy);
    c.rotate(atan2(ey - wy, ex - wx));
    for (let j = 0.2; j < 5; j += 0.83) line(j, -2.36, j, 2.36, j % 1.66 > 0.83 ? red : gold, 0.87);
    c.restore();
  }
  c.save();
  c.translate(wx, wy);
  c.rotate(a);
  shape(
    "#ffcb92",
    rust,
    0.43,
    -0.4,
    -1.43,
    [1, -1.8, 2.6, -1.25],
    [4, -1.15, 5, 0.1, 4, 0.65],
    [2, 1.94, 0, 1.27],
    [-0.4, -1.43],
  );
  line(1.95, -1.23, 3, -1.86, "#ffcb92", 1);
  dot(2.5, 0, 0.56, red);
  c.restore();
  if (!b && !joined)
    stole(ex + 3, ey + 1, -5 + sin(t * 3.49 - 0.5) * 4, 31, cos(t * 3.49 - 1) * 3, 4.4, false);
}
function dancer(b, s) {
  const { motions, gx, bx, turn, rise, t, px, py, beat, fling, spin, release, twirl } = s;
  const yaw = b ? -0.67 + 0.14 * sin(beat) + turn : 0.65 + 0.23 * cos(beat - 0.4);
  const x = b ? bx : gx,
    y = b ? 0 : -2.8;
  const hop = 1.65 * sin(beat * 2 - 0.75) + (b ? -0.9 : 0.9) * cos(beat);
  let ax = x + (b ? -1 : 1) * (2.5 + 1.7 * cos(beat + 0.4) - 2 * rise),
    ay = y - (b ? 73 : 79) + hop;
  let hip = y - (b ? 54 : 57) + hop * 0.9;
  const neckX = ax + (b ? -1 : 1),
    neckY = ay - 6;
  const headYaw = b ? yaw - 0.44 - 0.12 * sin(beat + 0.5) + 0.2 * sin(turn * 1.5) : yaw + 0.43;
  const r = b ? 7.4 : 10.3;
  const shoulder = (k) => [ax + k * r * cos(yaw), ay + sin(beat + 0.6) * k * 1.36];
  const arm1 = () => {
    let [u, v] = shoulder(b ? -1 : 1);
    arm(
      b,
      u,
      v,
      px + (b ? 1 : -1) * release * 7,
      py + release * (b ? -4 : 3),
      b ? -1 : 1,
      true,
      t,
      b ? 1 - 0.95 * twirl : 1,
    );
  };
  const arm2 = () => {
    const [u, v] = shoulder(b ? 1 : -1);
    let hx, hy;
    if (b) {
      hx = u + (23 + 4 * fling - 10 * twirl) * cos(yaw + 0.38);
      hy = v + 17 + 9 * sin(beat - 0.7) - 9 * fling + twirl * 7;
    } else {
      hx = x + 3 - 28 * release + 2 * cos(beat);
      hy = hip - 2 + 3 * sin(beat + 0.2) - 25 * release;
    }
    arm(b, u, v, hx, hy, 1, false, t, b ? 0.66 : 1.06 - 1.36 * release);
  };
  // The dupatta streams off the far shoulder. A gust follows each turn.
  let veil = () =>
    stole(
      ax + 2,
      ay - 6,
      18 + 16 * twirl + 7 * sin(beat - 0.3),
      41 - 12 * twirl,
      16 + 4 * sin(beat - 1.3),
      10.5,
      true,
    );
  if (b && cos(yaw) >= 0) veil();
  const nearJoined = b && sin(yaw) > 0.05;
  if (nearJoined) arm2();
  else arm1();
  // One foot lifts as the opposite foot carries the weight.
  for (let k of [-1, 1]) {
    const cycle = (((t / 1.8 + (b ? 0.12 : 0) + (k < 0 ? 0.5 : 0)) % 1) + 1) % 1;
    const flight = max(0, (cycle - 0.52) / 0.48),
      lift = sin(flight * PI);
    const settle = (at) => {
      const m = motions(at),
        beatAt = (at * tau) / 1.8;
      const part = ease((m.s - 3.15) / 0.65) - ease((m.s - 4.2) / 0.58);
      if (b) return 26 - 4 * m.rise + 4 * part + 6.1 * k * cos(m.turn) + 3 * sin(beatAt - 0.38);
      return -29 + 7 * m.rise - 4 * part + 6.8 * k + 4.8 * sin(beatAt + 0.67);
    };
    const start = t - cycle * 1.8;
    const fx = mix(settle(start + 0.45), settle(start + 2.25), ease(flight)) + 3.55 * k * lift;
    const fy = y - 4.6 * lift;
    leg(
      x + k * 4,
      hip - 1,
      fx,
      fy,
      b ? (sin(yaw) > 0.3 ? 1 : -1) : 1,
      b,
      lift * (b ? -0.51 : 0.51),
    );
  }
  if (b) skirt(x, hip, spin, twirl, t);
  line(ax, ay, neckX, neckY, "#a15d3e", 7);
  line(ax, ay, neckX, neckY, "#f5b77a", 6.3);
  bodice(b, x, hip, ax, ay, yaw, t);
  if (b && cos(yaw) < 0) veil();
  kashtiHead(c, {
    bride: b,
    x: neckX,
    y: ay - (b ? 9.3 : 10.9),
    size: b ? 15.7 : 17.8,
    yaw: atan2(sin(headYaw), cos(headYaw)),
    smile: 0.75,
    pitch: (b ? -0.11 : 0.055) + sin(beat - 0.22) * 0.083,
    blink: max(0, 1 - abs(((t + (b ? 0.1 : 1.04)) % 3.6) - 1.35) * 11),
    party: true,
  });
  if (nearJoined) arm1();
  else arm2();
}
export const drawSangeet = (ctx, x, y, w, h, t) => {
  c = ctx;
  c.save();
  c.translate(x + w * 0.5, y + h * 0.856);
  const k = h * 0.00682;
  c.scale(k, k);
  c.lineJoin = "round";
  c.lineCap = "round";
  const beat = (t * tau) / 1.8;
  const motions = (q) => {
    const s = ((q % 7.2) + 7.2) % 7.2;
    const rise =
      ease((s - 0.05) / 0.95) -
      ease((s - 2.82) / 0.95) +
      ease((s - 4.22) / 0.88) -
      ease((s - 6.5) / 0.7);
    const turn = tau * (ease((s - 1) / 1.8) - ease((s - 5.08) / 1.44));
    const twirl = sin(turn * 0.5) ** 2;
    return { rise, turn, twirl, s };
  };
  const { rise, turn, twirl, s } = motions(t);
  const spin = motions(t - 0.19).turn;
  const release = ease((s - 3.15) / 0.65) - ease((s - 4.2) / 0.58);
  const gx = -29 + 7 * rise - 4 * release + 3.4 * sin(beat + 0.45);
  const bx = 26 - 4 * rise + 4 * release + 3.2 * sin(beat - 0.5);
  const px = 2 + rise * 6 + 2 * sin(beat) + 3 * twirl,
    py = -60 - 44 * rise - 13 * release + 2.3 * cos(beat + 0.2);
  const state = { motions, gx, bx, turn, rise, t, px, py, beat, fling: rise, spin, release, twirl };
  dot(gx, -2.85, 22, "#47102896", 3.1);
  dot(bx, 0.6, 27 + 12 * twirl, "#47102881", 3.35);
  dancer(false, state);
  dancer(true, state);
  c.restore();
};

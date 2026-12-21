// Kashti · sky layer. Coordinates are logical pixels. The clock is in seconds.

const { sin, cos, PI, min, max, exp } = Math;
const tau = 2 * PI;
const mod = (n, span) => n - span * Math.floor(n / span);
function ease(a, b, v) {
  const u = min(1, max(0, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// Stable particles, even on reverse scroll or a jump to a chapter.
let seed = 9161;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function halo(c, x, y, r, core, middle) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, core);
  g.addColorStop(0.32, middle);
  g.addColorStop(1, "#ff9a2400");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function swallow(c, x, y, size, t, tilt) {
  // Flapping comes in short runs. The wingtips flex a fraction later than the elbows.
  const beat = 14 * t + 0.6 * sin(2.4 * t);
  const effort = ease(-0.5, 0.65, sin(2.12 * t));
  const elbow = -0.3 - 0.46 * sin(beat) * effort;
  const tip = -0.42 + 0.08 * sin(t * 2) - 0.79 * sin(beat - 0.84) * effort;
  c.save();
  c.translate(x, y + 0.06 * size * sin(beat - 1) * effort);
  c.rotate(tilt + 0.05 * sin(t * 1.8));
  c.scale(size, size);
  // Far wing and forked tail.
  c.fillStyle = "#57666a";
  c.beginPath();
  c.moveTo(-0.19, 0.05);
  c.quadraticCurveTo(0.01, elbow * 0.8, 0.69, tip * 0.69);
  c.quadraticCurveTo(0.36, elbow * 0.45, 0.15, 0.08);
  c.fill();
  c.fillStyle = "#232f37";
  c.beginPath();
  c.moveTo(-0.83, -0.06);
  c.lineTo(-0.4, 0.02);
  c.bezierCurveTo(-0.06, 0.045, 0.22, -0.14, 0.42, -0.02);
  c.lineTo(0.63, 0.045);
  c.lineTo(0.37, 0.08);
  c.quadraticCurveTo(0.19, 0.24, -0.4, 0.09);
  c.lineTo(-0.8, 0.23);
  c.lineTo(-0.58, 0.055);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(0.14, 0.05);
  c.quadraticCurveTo(-0.19, elbow, -0.47, elbow * 0.9);
  c.lineTo(-1.01, tip);
  c.quadraticCurveTo(-0.68, elbow * 0.39, -0.21, 0.12);
  c.fill();
  c.restore();
}

function flights(c, w, h, t, p, scale, alpha) {
  for (let k = 0; k < 2; ++k) {
    const leader = mod(0.51 + t * 0.088 + k * 0.72 - p * 0.45, 1.44) - 0.13;
    const size = scale * (k ? 0.017 : 0.028);
    c.globalAlpha = alpha * (k ? 0.57 : 0.84);
    for (let i = 0; i < (k ? 4 : 6); ++i) {
      const rank = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      const x = leader * w - rank * size * 2.75 + size * 0.53 * sin(0.95 * t + i);
      if (x < -size || x > w + size) continue;
      const height = (k ? 0.405 : 0.427) + 0.022 * sin(t * 0.8 + k * 4 - 0.4 * rank);
      const y = h * height + size * (side * rank * 1.24 + sin(t * 1.6 + 2 * i + k) * 0.53);
      swallow(
        c,
        x,
        y,
        size * (1 - i * 0.05),
        t * (1 + i * 0.013) + i * 0.69 + k,
        0.12 * cos(t + i),
      );
    }
  }
}

const lamps = Array.from({ length: 27 }, (_, i) => {
  const z = Math.pow(random(), 1.4);
  return {
    z,
    side: i % 2,
    x: 0.02 + random() * (i % 4 ? 0.21 : 0.42),
    y: i / 27,
    phase: tau * random(),
  };
});
function lanterns(c, w, h, t, p, horizon, scale, alpha) {
  for (const lamp of lamps) {
    const { z, side, x, y, phase } = lamp;
    const u = mod(y + t * (0.037 + z * 0.051), 1);
    const cy = horizon - u * (horizon + 0.09 * h);
    const cx =
      w * (side ? 1 - x : x) + scale * (sin(0.92 * t + phase) * 0.03 + (0.09 + z * 0.06) * (3 - p));
    const edge = min(cx, w - cx) / w;
    const away = 1 - 0.93 * ease(0.175, 0.295, edge) * (1 - ease(0.34, 0.43, cy / h));
    const s = (0.011 + z * 0.039) * scale;
    if (cx < -s * 2 || cx > w + s * 2 || cy < -s * 2) continue;
    c.save();
    c.globalAlpha = alpha * (0.53 + 0.47 * z) * away;
    c.translate(cx, cy);
    c.rotate(0.15 * sin(1.55 * t + phase));
    c.scale(s, s);
    halo(c, 0, 0.19, 1.72, "#fff1a1cc", "#ff96115e");
    const skin = c.createLinearGradient(0, -0.65, 0, 0.56);
    skin.addColorStop(0, "#bd3a1d");
    skin.addColorStop(0.38, "#f57629");
    skin.addColorStop(0.75, "#ffc04e");
    skin.addColorStop(1, "#fff1a3");
    c.fillStyle = skin;
    c.strokeStyle = "#ffd880";
    c.lineWidth = 0.036;
    c.beginPath();
    c.moveTo(-0.26, 0.54);
    c.bezierCurveTo(-0.44, 0.16, -0.46, -0.39, -0.31, -0.54);
    c.quadraticCurveTo(0, -0.68, 0.31, -0.54);
    c.bezierCurveTo(0.46, -0.39, 0.44, 0.16, 0.26, 0.54);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = "#ffe393aa";
    c.lineWidth = 0.026;
    c.beginPath();
    c.moveTo(-0.16, -0.57);
    c.quadraticCurveTo(-0.23, 0, -0.11, 0.51);
    c.moveTo(0.16, -0.57);
    c.quadraticCurveTo(0.23, 0, 0.11, 0.51);
    c.moveTo(-0.36, -0.36);
    c.quadraticCurveTo(0, -0.23, 0.36, -0.36);
    c.stroke();
    c.fillStyle = "#fffbd6";
    c.beginPath();
    c.ellipse(0, 0.46, 0.21, 0.07 + 0.03 * sin(9 * t + phase), 0, 0, tau);
    c.fill();
    c.restore();
  }
}

// Normalized x, y, burst radius, and seconds since first ignition.
const shows = [
  [
    [0.14, 0.31, 0.173, 0],
    [0.87, 0.19, 0.165, 1.25],
    [0.74, 0.425, 0.115, 2.04],
    [0.09, 0.165, 0.1, 3.15],
    [0.88, 0.33, 0.198, 4.1],
    [0.22, 0.425, 0.13, 5.16],
  ],
  [
    [0.83, 0.29, 0.216, 0],
    [0.135, 0.21, 0.182, 0.68],
    [0.225, 0.408, 0.119, 2.32],
    [0.925, 0.141, 0.118, 2.89],
    [0.13, 0.314, 0.193, 3.83],
    [0.77, 0.412, 0.14, 4.84],
  ],
].map((show) =>
  show.map(([x, y, r, delay], n) => ({
    x,
    y,
    r,
    delay,
    strokes: Array.from({ length: 56 }, (_, i) => {
      const theta = tau * ((i + random() * 0.54) / 56);
      // A hollow peony shell, a few scattered pistils and a shorter inner ring.
      const power = (0.81 + 0.21 * random()) * (i % 4 ? 1 : 0.31 + 0.24 * random());
      return {
        vx: cos(theta) * power,
        vy: sin(theta) * power,
        phase: tau * random(),
        life: 1.17 + random() * 1.05,
        color: (n + i) % 4 === 0 ? "#ff8890" : i % 3 ? "#ffd16d" : "#fff0b2",
      };
    }),
  })),
);
// Analytic exponential drag and gravitational settling in burst radii.
const distance = (t) => 1 - exp(-2.76 * t);
const fall = (t) => 0.27 * (t - (1 - exp(-1.8 * t)) / 1.8);
function fireworks(c, w, h, t, horizon, scale, alpha, show) {
  for (const shell of shows[show]) {
    const age = mod(t - shell.delay + 1.26, 6.2) - 0.66;
    if (age > 2.22) continue;
    const x = w * shell.x,
      y = h * shell.y,
      radius = scale * shell.r * 1.14;
    if (age < 0) {
      const py = y + (horizon - y) * Math.pow(-age / 0.66, 1.53);
      for (let j = 0; j < 19; ++j) {
        c.globalAlpha = alpha * (1 - j / 19);
        c.fillStyle = j < 4 ? "#fffbe2" : "#ffb648";
        c.fillRect(x + sin(j * 8) * j * 0.095, py + j * scale * 0.005, 1.3, j < 4 ? 2.3 : 1);
      }
      continue;
    }
    if (age < 0.78) {
      c.globalAlpha = alpha * (1 - age / 0.78) ** 2;
      halo(c, x, y, radius * 1.55, "#ffeedabc", "#ff904e60");
    }
    const weight = alpha * (1 - ease(0.36, 1.36, age) * 0.66);
    const size = min(2.9, scale * 0.0054);
    const advance = distance(age);
    const drop = fall(age);
    for (const spark of shell.strokes) {
      const { vx, vy, phase, life } = spark;
      if (age >= life) continue;
      const flicker = 0.75 + 0.25 * sin(20 * age + phase);
      const light = (1 - ease(life - 0.62, life, age)) * flicker;
      const headX = x + radius * advance * vx;
      const headY = y + radius * (advance * vy + drop);
      const past = max(0, age - 0.44 - 0.14 * sin(phase));
      const tail = distance(past);
      c.strokeStyle = spark.color;
      if (age < 1.15) {
        c.fillStyle = spark.color;
        c.globalAlpha = 0.13 * alpha * light * (1 - age / 1.15);
        c.beginPath();
        c.arc(headX, headY, size * 2.1, 0, tau);
        c.fill();
      }
      c.globalAlpha = weight * light * 0.98;
      c.lineWidth = size * (0.56 + 0.25 * sin(phase));
      c.beginPath();
      c.moveTo(headX, headY);
      c.quadraticCurveTo(
        x + (radius * vx * (advance + tail)) / 2,
        y + radius * ((vy * (advance + tail)) / 2 + fall((age + past) / 2)),
        x + radius * vx * tail,
        y + radius * (vy * tail + fall(past)),
      );
      c.stroke();
      c.globalAlpha = light * alpha;
      c.fillStyle = "#fff6c3";
      c.fillRect(headX - size / 2, headY - size / 2, size, size);
      c.fillStyle = spark.color;
      // Falling sparks are sampled from the same trajectory at earlier times.
      for (let j = 1; j <= 6; j++) {
        const dt = j * 0.103 + 0.026 * cos(phase);
        const a = age - dt;
        if (a <= 0) break;
        const glint = 0.64 + 0.36 * sin(phase + age * 9 + j * 1.68);
        c.globalAlpha = alpha * light * glint * (1 - j * 0.096);
        const d = distance(a);
        c.fillRect(
          x + radius * (d * vx + dt * 0.043 * cos(phase + j)),
          y + radius * (d * vy + fall(a) + 0.214 * dt * dt),
          size * 0.8,
          size * 0.93,
        );
      }
    }
  }
}

export function kashtiSky(ctx, w, h, t, p, horizon, reduced) {
  if (w <= 0 || h <= 0) return;
  if (reduced) t = 0.19;
  const scale = min(w, 0.79 * h);
  const birds = 1 - ease(2.04, 2.76, p);
  const lantern = 1 - ease(0.16, 0.96, Math.abs(3 - p));
  const mandap = 1 - ease(0.14, 0.85, Math.abs(4 - p));
  const last = ease(5.16, 5.93, p);
  const alpha = ctx.globalAlpha;
  ctx.save();
  if (birds > 0.001) flights(ctx, w, h, t, p, scale, alpha * birds);
  if (lantern > 0.001) lanterns(ctx, w, h, t, p, horizon, scale, alpha * lantern);
  if (mandap + last > 0.001)
    fireworks(ctx, w, h, t, horizon, scale, alpha * (mandap + last), last > 0 ? 1 : 0);
  ctx.restore();
}

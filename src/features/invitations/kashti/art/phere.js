import { kashtiHead } from "./portraits";
// The lakeside mandap. Work in a 400-unit vertical projection with the fire at the origin.

const { PI, sin, cos, max, min, abs, sqrt, floor } = Math,
  TAU = PI * 2;
const gold = "#edbd68",
  gleam = "#fff1b5",
  ink = "#6f321e",
  red = "#921733",
  silk = "#d74640";
const mod = (n) => n - floor(n),
  clip = (n) => min(1, max(0, n));
const period = 9.6,
  radius = 114,
  depth = 13.85 / radius;
function actor(t, bride) {
  const a = (t * TAU) / period + 0.43 - (bride ? 1.03 : 0),
    x = radius * sin(a),
    z = -radius * cos(a);
  const yaw = PI * 0.5 - a,
    front = cos(yaw),
    dir = sin(yaw);
  const scale = (1 + (0.055 * z) / radius) * (bride ? 0.907 : 0.97);
  const phase = mod((t / period) * 8 + (bride ? 0.34 : 0)),
    sway = sin(TAU * phase),
    bob = cos(2 * TAU * phase);
  const lean = 1.65 * sway,
    shoulders = yaw - 0.113 * sway;
  // Each foot stays where it landed until toe-off. Move via a smooth swing arc to the next contact.
  const feet = [-1, 1]
    .map((side) => {
      const u = mod(phase + (side < 0 ? 0.5 : 0)),
        f = clip((u - 0.57) / 0.43),
        lift = sin(f * PI);
      const offset = ((0.285 - u + f * f * (3 - 2 * f)) * TAU) / 8,
        r = radius + side * 6.8 * scale;
      const fx = (r * sin(a + offset) - x) / scale,
        fz = (-r * cos(a + offset) - z) / scale;
      return {
        x: fx,
        y: fz * depth - 7 - 10 * lift,
        z: fz,
        side,
        roll: lift * cos(f * PI),
        yaw: yaw - offset,
      };
    })
    .sort((a, b) => a.z - b.z);
  return {
    x,
    z,
    y: z * depth,
    a,
    dir,
    yaw,
    front,
    scale,
    feet,
    phase,
    bride,
    sway,
    bob,
    lean,
    shoulders,
  };
}
export const drawPheras = function (c, x, y, w, h, t) {
  c.save();
  c.translate(x + w * 0.5, y + 0.79 * h);
  c.scale(w / 800, h / 400);
  c.lineCap = "round";
  c.lineJoin = "round";
  const groom = actor(t, false),
    bride = actor(t, true);
  function dot(x, y, r, col, b = r, turn = 0) {
    c.beginPath();
    c.ellipse(x, y, r, b, turn, 0, TAU);
    c.fillStyle = col;
    c.fill();
  }
  function path(p, col, stroke, width = 0.9) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i++) {
      const q = p[i];
      if (q.length === 2) c.lineTo(...q);
      else if (q.length === 4) c.quadraticCurveTo(...q);
      else c.bezierCurveTo(...q);
    }
    if (col) {
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function grad(x, y, x2, y2, ...colors) {
    const g = c.createLinearGradient(x, y, x2, y2);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "#ffa40000");
    dot(x, y, r, g);
  }
  function band(a, b, r, color, trim = ink) {
    path([a[0], a[1], b], null, trim, r + 1.45);
    path([a[0], a[1], b], null, color, r);
    path([a[0] - r * 0.19, a[1] - 1, [b[0] - r * 0.19, b[1] - 1]], null, "#ffeab04d", r * 0.38);
  }
  function arch(x, y, endX, endY, color, wide, amp) {
    path([x, y, [(x + endX) * 0.5, y + amp, endX, endY]], null, color, wide);
  }
  function angavastram() {
    // Gathbandhan. The two ends follow the groom's stole and the bride's fingers.
    const A = groom,
      B = bride;
    const ax = A.x + A.scale * (-12 * A.dir + 12 * cos(A.shoulders) + A.lean),
      ay = A.y + A.scale * (-149 + A.bob * 1.4);
    const bx = B.x + B.scale * (32 * sin(B.shoulders) + B.lean),
      by = B.y + B.scale * (-117 + B.bob * 1.27 + 2.5 * sin(t * 2.28 + 2.7));
    const kx = ax * 0.53 + bx * 0.47 + sin(t * 3.1) * 1.8,
      ky = (ay + by) * 0.5 + 28 + cos(t * 4.5) * 2;
    const drape = [
      ax,
      ay,
      [ax * 0.66 + kx * 0.34, ky - 4, kx, ky],
      [kx * 0.25 + bx * 0.75, ky + 3, bx, by],
    ];
    path(drape, null, ink, 10);
    path(drape, null, gold, 8.5);
    path(drape, null, silk, 6);
    path(drape, null, "#facb86", 1.3);
    path([kx - 3, ky, [kx + 5, ky + 12, kx + 7 * sin(4 * t), ky + 24]], null, ink, 8);
    path([kx - 3, ky, [kx + 5, ky + 12, kx + 7 * sin(4 * t), ky + 24]], null, red, 6);
    dot(kx, ky, 6, ink);
    dot(kx, ky, 5, gold);
    dot(kx - 1, ky - 1, 3, silk);
    dot(kx + 7 * sin(4 * t), ky + 24, 4, gold, 2);
  }
  function leg(f, A) {
    const { side, x, y, roll } = f,
      { dir, front, lean, bob, bride } = A;
    const hx = lean + front * side * 9,
      hy = -98 + 1.4 * bob;
    // Two-link knee solution in the sagittal plane.
    const d = x * dir + f.z * front,
      len = Math.hypot(d, y - hy),
      bend = sqrt(max(0, 47.5 ** 2 - len ** 2 * 0.25));
    const kx = (hx + x) * 0.5 + (dir * bend * (y - hy)) / len,
      ky = (hy + y) * 0.5 - (bend * d) / len;
    const k = [kx, ky],
      a = [x, y];
    band([hx, hy], k, 15, "#e9c08b");
    band(k, a, 11.5, bride ? "#de945e" : "#ffebbe");
    for (let j = 0; j < 4; j++) {
      const u = 0.57 + 0.105 * j,
        v = kx * (1 - u) + x * u,
        r = ky * (1 - u) + y * u;
      arch(v - 5, r, v + 5, r - 1, bride ? gold : "#b78247", 1.2, 3);
    }
    const dx = sin(f.yaw);
    c.save();
    c.translate(x, y + 2);
    c.rotate(dx * roll * 0.35);
    dot(dx * 4, 2, 6 + abs(dx) * 7, ink, 3.85);
    dot(dx * 4, 1, 5.6 + abs(dx) * 6.4, bride ? "#e8825a" : "#dba059", 3.2);
    dot(dx * 8, 0.6, 4.5, bride ? red : "#ffe7a5", 2);
    path([0, -2, [dx * 12, 4, dx * 17, -1]], null, "#915132", 1.6);
    dot(dx * 17, -1, 1.6, gold);
    c.restore();
  }
  function skirt(A) {
    const { bride, bob, lean, sway, dir } = A;
    const center = lean * 0.6,
      top = -122 + 1.4 * bob;
    const hem = (bride ? -10 : -40) + 1.1 * bob,
      legSpread = abs(A.feet[0].x - A.feet[1].x);
    const edge = bride ? 46 + legSpread * 0.29 : 25.5 + legSpread * 0.17;
    const drag = (bride ? -9 : -2.2) * dir + lean * 0.7;
    const side = bride ? 16 : 17.5;
    function uv(q, r) {
      const wave = (bride ? 2.3 : 0.9) * sin(8 * q + t * 5) * r * r;
      return [
        center + (side + q * sway * 0.5) * q * (1 - r) + (drag + edge * q) * r + wave,
        top + (hem - top) * r + (bride ? 5 : 3) * (1 - q * q) * r + wave * 0.6,
      ];
    }
    const panels = 12;
    let a = uv(-1, 0),
      b = uv(-1, 1);
    const shade = bride
      ? ["#76172b", "#b9212c", "#f04f3e", "#c22430", "#94162c", "#641025"]
      : ["#b88046", "#f7d699", "#fff1c5", "#e2ae6b", "#f9deac", "#a65a2e"];
    path(
      [...a, uv(1, 0), uv(1, 1), [drag, hem + 9, ...b]],
      grad(drag - edge, 0, drag + edge, 0, ...shade),
      ink,
      1.25,
    );
    for (let n = 0; n < panels; n++) {
      const q = (n * 2) / panels - 1,
        Q = q + 2 / panels,
        mid = (Q + q) * 0.5;
      const start = uv(q, 0),
        end = uv(q, 1);
      path([...start, end, uv(mid, 1)], n % 2 ? "#5d0b2650" : "#65221c38");
      path([...start, uv(q, 0.56), end], null, bride ? "#ffbc59" : "#a86433", 0.83);
      if (n % 2 === 0) path([...uv(mid, 0.18), uv(mid, 0.88)], null, "#ffefad80", 1.2);
      for (let j = 0; j < 5; j++) {
        const [u, v] = uv(mid, 0.24 + j * 0.145 + (n % 2) * 0.048);
        dot(u, v, 1.2, bride ? "#ffd883" : "#cd8e44", 2.1, n % 2 ? 0.68 : -0.68);
      }
    }
    for (let i = 0; i < 4; i++) {
      const r = 1 - [0.12, 0.097, 0.047, 0.013][i];
      const p = [...uv(-1, r)];
      for (let j = 1; j <= 14; j++) p.push(uv(-1 + (2 * j) / 14, r));
      path(p, null, i === 1 ? ink : i === 2 ? gold : gleam, i === 1 ? 6 : i === 2 ? 3 : 1.6);
    }
    for (let j = 0; j < 16; j++) {
      const [u, v] = uv(-0.93 + j / 8, 0.907);
      dot(u, v, 1.45, gold, 1.8);
    }
  }
  function celebrant(A) {
    const { x, y, scale, dir, bride, yaw, bob, sway, lean, feet, shoulders } = A;
    const breath = sin(t * 2.28 + (bride ? 2.7 : 0)),
      s = sin(shoulders),
      f = cos(shoulders);
    const rise = bob * 1.27 + 0.5 * breath,
      neckX = lean + dir * 2;

    const baseSkin = bride ? "#f3b57d" : "#df935a";
    const headX = neckX + dir * (2.2 + breath * 0.7),
      headY = -179 + rise;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    function veil() {
      const tall = bride ? headY - 4 : -153 + rise;
      const d = bride ? 70 : 35;
      const out = lean - dir * d + 3 * sin(t * 3.3),
        low = (bride ? -7 : -58) + 2 * sin(t * 4) + rise;
      const sc = bride ? 14 : 10,
        center = bride ? headX : neckX - 12 * s;
      const turn = bride ? 17 : 12;
      const hem = bride ? 31 : 11;

      const tail = (i, off = 0) => [out + i * hem, low + off + 3 * sin(i * 3 + t * 4)];
      const curve = (i, off = 0) => [
        center + i * sc,
        tall,
        [center + i * turn, tall + 37, lean - dir * 23 + i * turn * 1.9, low - 15, ...tail(i, off)],
      ];
      const L = curve(-1),
        R = curve(1),
        [ax, ay, bx, by] = L[2];
      const outline = [...R, [out, low + 6, ...tail(-1)], [bx, by, ax, ay, L[0], L[1]]];
      const tones = bride
        ? ["#891a27", "#d03435", "#a3152e", "#ff6846", "#9a1932"]
        : ["#be5736", "#ffba70", "#d9814e"];
      path(outline, grad(out - hem, 0, out + hem, 0, ...tones), ink, 1.3);
      for (let j = 0; j <= 6; j++) {
        const q = j / 3 - 1,
          edge = j === 0 || j === 6;
        const line = curve(q);
        path(line, null, edge ? gold : "#ef8e57", edge ? 3 : 0.88);
        const [a, b, [p, r, u, v, X, Y]] = line;
        for (let i = 0; i < 7; i++) {
          const m = 0.15 + 0.126 * i + (j % 2) * 0.044,
            n = 1 - m;
          const U = a * n ** 3 + 3 * p * n * n * m + 3 * u * n * m * m + X * m ** 3,
            V = b * n ** 3 + 3 * r * n * n * m + 3 * v * n * m * m + Y * m ** 3;
          dot(U, V, edge ? 0.9 : 1.5, edge ? gleam : gold, edge ? 0.9 : 2.2, 0.4);
        }
      }
      path([...tail(-1, -1), [out, low + 5, ...tail(1, -1)]], null, gold, 3.3);
    }
    function arm(k) {
      const elbow = [
        lean + f * k * (bride ? 17 : 21) + 7 * s + 1.2 * sway,
        -120 + rise + 1.8 * k * sway,
      ];
      const shoulder = [neckX + f * k * (bride ? 16 : 19), -149 + rise + k * sway * 0.9];
      const wrist = [lean + s * 27 + f * k * 6, -115 + rise + 2 * breath + k * 1.45];
      const mid = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      const cuff = mid(shoulder, elbow, 0.66);
      band(shoulder, elbow, bride ? 8.7 : 13, bride ? baseSkin : "#f9deb2");
      band(shoulder, cuff, bride ? 11.3 : 13, bride ? "#b72030" : "#f8db9d");
      for (let i = 0; i < 4; i++) {
        const [u, v] = mid(shoulder, cuff, i * 0.26);
        dot(u + (i % 2) * 4 - 2, v, 1.5, bride ? gold : "#bd8040", 1.8);
      }
      if (bride) path([cuff[0] - 4.6, cuff[1], [cuff[0] + 4.8, cuff[1]]], null, gold, 3);
      band(elbow, wrist, bride ? 8.1 : 11.9, bride ? baseSkin : "#ffe6ad");
      for (let j = 0; j < 5; j++) {
        const [u, v] = mid(elbow, wrist, 0.53 + j * 0.1);
        const angle = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
        dot(u, v, 1.9, j % 2 ? (bride ? red : "#c68242") : gold, bride ? 5.9 : 6.5, angle);
      }
      const hand = [wrist[0] + s * 5 - f * k * 2, wrist[1] - 2];
      dot(...hand, 7, ink, 4.8, -s * 0.3);
      dot(hand[0], hand[1] - 0.5, 6.8, baseSkin, 4.3, -s * 0.3);
      dot(hand[0] + s * 2, hand[1] - 3.5, 3.6, baseSkin, 2.3, s * 0.3);
      dot(hand[0] - k * 1.4, hand[1], 1.3, gleam);
    }
    function haar() {
      const b = dir * 18 + lean + sway * 2;
      for (const k of [-1, 1]) {
        const a = neckX + f * k * 10,
          m = dir * 18 + f * k * 12 + lean;
        const p = [
          a,
          -159 + rise,
          [m, -145 + rise, b + k * f * 6, -86 + rise],
          [b, -73 + rise, b, -76 + rise],
        ];
        path(p, null, ink, 7.3);
        path(p, null, "#f8dfaa", 5.9);
        for (let j = 0; j < 19; j++) {
          const r = j / 19,
            n = 1 - r,
            u = a * n * n + 2 * m * n * r + (b + k * f * 6) * r * r,
            v = -159 + 28 * r + 45 * r * r + rise;
          const flower = j % 5 === 3 || j % 5 === 4;
          dot(u, v, 3.6, flower ? red : "#fff1c2");
          dot(u - 1, v - 1, 1.6, flower ? "#f64739" : "#d59a4d");
        }
      }
      dot(b, -78 + rise, 5.1, red);
      dot(b - 1, -80 + rise, 2.6, silk);
    }
    const near = s >= 0 ? -1 : 1;
    veil();
    feet.forEach((foot) => leg(foot, A));
    skirt(A);
    for (const side of [-1, 1]) arm(side);
    const shoulder = (bride ? 14 : 15.3) + 6 * abs(f),
      n = neckX;
    const body = [
      n - 8,
      -161 + rise,
      [n - shoulder - 7, -155 + rise, n - shoulder + 1, -139 + rise, lean - 15, -117 + rise],
      [lean, -113 + rise, lean + 15, -117 + rise],
      [n + shoulder - 1, -138 + rise, n + shoulder + 7, -155 + rise, n + 8, -161 + rise],
    ];
    path(
      body,
      grad(
        n - shoulder,
        0,
        n + shoulder,
        0,
        ...(bride ? ["#822134", "#d63730", "#a01420"] : ["#df9c61", "#fff1c6", "#dbaa69"]),
      ),
      ink,
      1.1,
    );
    band([headX, -172 + rise], [n, -159 + rise], 14, baseSkin);
    for (let k = 0; k < 3; k++)
      arch(
        n - 10 - k * 1.6,
        -159 + rise,
        n + 10 + k * 1.6,
        -159 + rise,
        k === 1 ? ink : gold,
        2.6,
        11 + k * 4,
      );
    arch(lean - 15, -119 + rise, lean + 15, -119 + rise, ink, 4.5, 5);
    arch(lean - 15, -119 + rise, lean + 15, -119 + rise, gold, 2.8, 5);
    if (f > -0.38) {
      c.save();
      c.globalAlpha *= clip((f + 0.38) / 0.42);
      if (!bride) {
        const m = n + f * 13 - 6 * s;
        path([m, -155 + rise, [m + 2 * s, -130, lean + f * 20, -57 + rise]], null, "#9b4926", 12);
        path([m, -155 + rise, [m + 2 * s, -130, lean + f * 20, -57 + rise]], null, "#ef9b54", 10);
        path([m, -155 + rise, [m + 2 * s, -130, lean + f * 20, -57 + rise]], null, gold, 2.1);
      }
      haar();
      c.restore();
    }
    // Sleeves and the veil wrap around opposite sides as the shoulders turn.
    for (const side of [-near, near]) {
      const visibility = clip((f * 0.8 - s * side + 0.125) / 0.29);
      if (visibility > 0) {
        c.save();
        c.globalAlpha *= visibility;
        arm(side);
        c.restore();
      }
    }
    if (f < 0.02) {
      c.save();
      c.globalAlpha *= clip((0.02 - f) / 0.41);
      veil();
      c.restore();
    }
    kashtiHead(c, {
      bride,
      x: headX,
      y: headY,
      size: 36,
      yaw: yaw - 0.08 + 0.09 * breath,
      pitch: 0.096 + 0.04 * breath - 0.027 * bob,
      blink: clip((0.036 - abs(mod(t / 3.2 + (bride ? 0.2 : 0.7)) - 0.5)) * 35),
      party: false,
    });
    c.restore();
  }
  function agni() {
    const flicker = 0.76 + 0.12 * sin(12 * t) + 0.09 * sin(17 * t + 0.5);
    dot(0, 1, 39, "#4b0d2566", 6);
    glow(0, -16, 78, "#ffae295e");
    for (let i = 0; i < 3; i++) {
      const m = 26 - 3 * i,
        Y = -i * 7;
      path(
        [-m, Y, [m, Y], [m - 1, Y - 7], [1 - m, Y - 7]],
        grad(-m, 0, m, 0, "#924827", "#fec444", "#fff1a7", "#ca7f2b", "#773621"),
        ink,
      );
      path([-m, Y - 6, [m, Y - 6]], null, gleam, 1.4);
      for (let j = 3 - m; j < m - 2; j += 5)
        dot(j, Y - 3.6, 1.35, j % 2 ? "#8d2533" : "#684122", 1.7, 0.8);
    }
    dot(0, -21, 19, "#581611", 3.5);
    for (let i = 0; i < 5; i++) {
      const X = (i - 2) * 5.7,
        Y = -22,
        drift = 4 * sin(9 * t + 2 * i);
      const v = (38 - 9 * abs(i - 2)) * flicker + 3.3 * sin(i + t * 10);
      path(
        [
          X - 5,
          Y,
          [X - 10, Y - v * 0.45, X + drift, Y - v * 0.66, X + drift, Y - v],
          [X + drift + 2, Y - v * 0.6, X + 10, Y - v * 0.5, X + 5, Y],
          [X, Y + 3, X - 5, Y],
        ],
        grad(0, Y - v, 0, Y, "#ed581a", "#ffab16", "#fffa94"),
      );
    }
    glow(0, -28, 36, "#ffe565dd");
    path([-7, -21, [-9, -31, 3, -34, 2, -47], [4, -35, 13, -25, 5, -21]], "#ffffc8");
    for (let i = 0; i < 12; i++) {
      const f = mod(i * 0.618 + t * 0.58);
      dot(sin(i * 3 + 6 * f) * (9 + 9 * f), -21 - f * 62, 1.25 * (1 - f) + 0.18, "#fff4a3");
    }
  }
  for (const p of [groom, bride]) {
    dot(p.x, p.y + 1, p.bride ? 49 : 30, "#4f0b223d", 5.8);
    for (const f of p.feet)
      dot(p.x + f.x * p.scale, p.y + f.z * depth * p.scale, 14, "#42142342", 2.2);
  }
  const order = [groom, bride, { z: 0, fire: true }, { z: (groom.z + bride.z) / 2, ribbon: true }];
  order.sort((a, b) => a.z - b.z);
  for (const p of order)
    if (p.fire) agni();
    else if (p.ribbon) angavastram();
    else celebrant(p);
  c.restore();
};

import { drawSangeet } from "./dance";
import { drawPheras } from "./phere";
import { seated } from "./seated";
import { kashtiSky } from "./sky";
export function createLake(canvas, texture, onLayer) {
  // Kashti · a moving stage for Lake Pichola. All measurements are CSS pixels.

  const { PI, sin, cos, min, max, abs, floor, pow } = Math,
    tau = 2 * PI;
  const bound = (n, a = 0, b = 1) => max(a, min(b, n)),
    mix = (a, b, x) => a + (b - a) * x;
  const smooth = (x) => bound(x) ** 2 * (3 - 2 * bound(x));
  const fade = (a, b, x) => smooth((x - a) / (b - a)),
    mod = (n, m = 1) => ((n % m) + m) % m;
  let seed = 47021;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const S = Array.from({ length: 620 }, () => [rand(), rand(), rand(), rand(), rand()]);
  const out = canvas.getContext("2d", { alpha: false });
  const layer = () => document.createElement("canvas");
  const bank = layer(),
    c = bank.getContext("2d", { alpha: false }),
    craft = layer(),
    boat = craft.getContext("2d");
  const colors = [
    ["c6dfd7", "fff2d5", "ffd496", "95c2ac", "096268", "063f49"],
    ["ffc9ae", "fff0d6", "fbae80", "fcbe89", "438c8c", "143f51"],
    ["acd8d0", "fcf0c8", "ffc67f", "9bb993", "287675", "034440"],
    ["241838", "643554", "ff9561", "d77c57", "44274b", "101e36"],
    ["081a39", "1e3458", "a75563", "735462", "0b3851", "041a30"],
    ["101f43", "264869", "756187", "937991", "124353", "052232"],
    ["1c1434", "49274d", "c35b65", "b25558", "3c2a43", "120f28"],
  ].map((a) => a.map((s) => s.match(/../g).map((h) => parseInt(h, 16))));
  const I = {};
  let W,
    H,
    U,
    R,
    imagesReady = false,
    waterline;
  const drops = [];
  // Slow connections and missing ornamental layers must not block the guest itinerary.
  const opening = [];
  for (const name of "boat palace hills garden music vows lotus branch".split(" ")) {
    I[name] = layer();
    const img = new Image();
    img.src = "/images/invitation-templates/kashti/" + name + ".webp";
    const loaded = img.decode().then(
      () => {
        I[name] = img;
        if (imagesReady) onLayer();
      },
      () => {
        /* Keep a transparent layer when an image is unavailable. */
      },
    );
    if (!["music", "garden", "vows"].includes(name)) opening.push(loaded);
  }
  const ready = Promise.race([
    Promise.all(opening),
    new Promise((resolve) => setTimeout(resolve, 2400)),
  ]).then(() => (imagesReady = true));
  const grain = layer();
  grain.width = grain.height = 180;
  const gt = grain.getContext("2d"),
    data = gt.createImageData(180, 180);
  for (let j = 0; j < data.data.length; j += 4) {
    const k = rand() * 255;
    data.data.set([k, k, k, 255], j);
  }
  gt.putImageData(data, 0, 0);
  texture.style.backgroundImage = "url(" + grain.toDataURL() + ")";
  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    U = min(W, 0.6 * H);
    R = min(2.3, window.devicePixelRatio || 1, Math.sqrt(2450000 / (W * H)));
    for (const el of [canvas, bank]) {
      el.width = Math.ceil(W * R);
      el.height = Math.ceil(H * R);
    }
    out.setTransform(R, 0, 0, R, 0, 0);
    c.setTransform(R, 0, 0, R, 0, 0);
    craft.width = Math.ceil(1.13 * U * R);
    craft.height = Math.ceil(0.56 * U * R);
    boat.setTransform(R, 0, 0, R, 0, 0);
  }
  function gradient(ctx, y0, y1, stops) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    for (const [x, k] of stops) g.addColorStop(x, k);
    return g;
  }
  function glow(ctx, x, y, r, color, opacity = 1) {
    if (opacity <= 0 || r < 0.1) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    ctx.save();
    ctx.globalAlpha *= bound(opacity);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  function dot(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function oval(ctx, x, y, rx, ry, line, lw) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  // One sky and one lake are gradually relit, including during reverse traversal.
  function light(p) {
    const j = min(5, floor(p)),
      d = p - j;
    return colors[j].map(
      (row, k) =>
        "rgb(" + row.map((r, i) => Math.round(mix(r, colors[j + 1][k][i], d))).join(",") + ")",
    );
  }
  function sky(t, p, y, ink, night, reduce) {
    c.fillStyle = gradient(c, 0, y, [
      [0, ink[0]],
      [0.42, ink[1]],
      [1, ink[2]],
    ]);
    c.fillRect(0, 0, W, y + 1);
    let sx = W * (0.22 + 0.55 * bound(p / 2.84)),
      sy = H * (0.426 - 0.048 * sin(p * 1.94) + 0.05 * fade(1.7, 2.8, p));
    if (night < 1) {
      c.save();
      c.globalAlpha = 1 - night;
      const radius = 0.085 * U;
      glow(c, sx, sy, 5 * radius, "#fff5ac", 0.93);
      dot(c, sx, sy, radius, "#fffbe1");
      for (let j = 1; j < 4; j++) oval(c, sx, sy, radius + j * 3, radius + j * 3, "#fffbdbbb", 0.8);
      c.restore();
    }
    if (night > 0) {
      c.save();
      c.globalAlpha = night;
      for (let j = 0; j < 126; j++) {
        const [a, b, d] = S[j];
        c.globalAlpha = night * (0.56 + 0.37 * sin(t * 1.7 + j)) * (abs(a - 0.5) < 0.29 ? 0.32 : 1);
        dot(c, a * W, b * y, 0.35 + d * U * 0.002, "#fff6ce");
      }
      c.globalAlpha = night;
      sx = W * (0.24 + 0.5 * fade(3.35, 5.2, p));
      sy = (0.493 - 0.09 * fade(2.55, 4.8, p)) * H;
      const r = U * 0.051;
      glow(c, sx, sy, 5 * r, "#fff2cd", 0.55);
      dot(c, sx, sy, r, "#fff6dc");
      oval(c, sx, sy, r * 1.18, r * 1.18, "#fff3d770", 0.8);
      c.restore();
    }
    // Ink and leaf strands travel at a fraction of the camera's speed.
    c.save();
    for (let j = 0; j < 46; j++) {
      const [a, b, d, e, n] = S[j + 107],
        x = mod(a - p * 0.06 + t * 0.0017, 1.45) - 0.2;
      const len = U * (0.07 + d * 0.36),
        h = H * (0.31 + b * 0.24);
      c.fillStyle = night > 0.7 ? "#ffc294" : "#fff8dc";
      c.globalAlpha = (0.06 + n * 0.25) * (1 - 0.63 * night);
      c.beginPath();
      c.moveTo(x * W, h);
      c.bezierCurveTo(
        x * W + len * 0.22,
        h - U * 0.023 * e,
        x * W + len * 0.41,
        h + 3,
        x * W + len,
        h - 1,
      );
      c.bezierCurveTo(x * W + len * 0.62, h + 3, x * W + len * 0.3, h - 3, x * W, h);
      c.fill();
    }
    c.restore();
    kashtiSky(c, W, H, t, p, y, reduce);
    return sx;
  }
  function shore(t, p, y, night) {
    const hw = max(W * 1.44, 1.12 * H),
      hh = min(hw / 3, H * 0.308),
      dx = (hw - W) * (0.17 + 0.11 * p);
    c.save();
    c.globalAlpha = 0.83 - 0.39 * night;
    c.drawImage(I.hills, -dx, y - hh * 0.975, hw, hh);
    c.restore();
    // These locations occupy physical positions along the journey.
    const gap = max(1.34 * W, 1.45 * U);
    const stops = [
      [0, "palace", 1.19, 0.47],
      [2, "garden", 1.26, 0.4],
      [3, "music", 1.26, 0.5],
      [4, "vows", min(1.25, (0.663 * H) / U), 0.5],
      [5, "palace", 1.59, 0.34],
    ];
    for (const [i, key, f, x] of stops) {
      if (!(I[key] instanceof Image)) continue;
      let img = I[key],
        w = f * U,
        h = (w * img.height) / img.width;
      const cx = (i - p) * gap + W * 0.5 + (x - 0.5) * U,
        l = cx - w / 2;
      if (l + w < 0 || l > W) continue;
      const bottom = y + (key === "palace" ? 0.026 : 0.007) * h;
      c.save();
      if (key === "palace" && i > 0) {
        c.globalAlpha = 0.88;
      }
      c.drawImage(img, l, bottom - h, w, h);
      c.restore();
      if (key === "music") {
        drawSangeet(c, l, bottom - h, w, h, t);
        for (const a of [0.047, 0.223, 0.297, 0.504, 0.787, 0.87, 0.961]) {
          const py = a === 0.504 ? 0.15 : 0.47;
          glow(
            c,
            l + a * w,
            bottom - h * py,
            0.05 * w,
            "#ffcf63",
            0.58 + 0.22 * sin(a * 33 + 3 * t),
          );
        }
        for (let j = 0; j < 22; j++) {
          let q = j / 21;
          const x = l + w * (0.155 + 0.69 * q),
            yb = bottom - h * (0.98 - 0.15 * abs(2 * q - 1) - 0.072 * abs(sin(q * 2 * PI)));
          glow(c, x, yb, w * 0.023, "#ffe08f", 0.56 + 0.4 * sin(j * 0.6 - 3 * t));
        }
      }
      if (key === "vows") drawPheras(c, l, bottom - h, w, h, t);
      if (key === "palace" && night > 0.45) {
        for (let j = 0; j < 45; j++) {
          let x = l + w * (0.08 + j * 0.019);
          glow(c, x, y - h * 0.083, w * 0.019, "#ffbc58", 0.5 + 0.15 * sin(j * 14 + 3 * t));
          dot(c, x, y - h * 0.083, 0.002 * w, "#ffe8ad");
        }
      }
    }
    if (night > 0) {
      c.save();
      c.globalAlpha = night * 0.72;
      for (let j = 0; j < 65; j++) {
        const a = S[j][0],
          xx = mod(a - p * 0.38) * W;
        const wy = y - S[j][1] * 0.029 * U;
        dot(c, xx, wy, 0.0019 * U, "#ffc075");
      }
      c.restore();
    }
  }
  // A projected reflection samples horizontal strips of the real bank and boat canvases.
  // Displacement grows towards the viewer. Separate waves prevent the reflected lights
  // from moving in lockstep with the spray and the bob of the hull.
  function reflection(src, x, y, w, depth, t, strength, size, sourceY) {
    const step = max(0.9, depth / 176);
    for (let a = 0; a < depth; a += step) {
      const v = a / depth,
        vv = Math.sqrt(v),
        amp = vv * size;
      const phi = a * 0.24 - t * 2.38,
        fine = sin(3.6 * a + t * 3.18);
      const stretch = 1.17 + 0.25 * v;
      const u = a * stretch + amp * (sin(phi) * 0.87 + sin(1.5 * a + t * 1.7) * 0.69 + fine * 0.37);
      const offset = amp * (sin(phi * 1.3 + t * 0.6) + sin(0.75 * a - 2.26 * t) + fine * 0.8);
      const sy = bound((sourceY - u - step) * R, 0, src.height - 2);
      out.globalAlpha = strength * (1 - v) ** 1.78 * (0.71 + 0.12 * fine);
      // Sample from inside the plate so the wave never uncovers the canvas edges.
      const inset = src === bank ? Math.abs(offset) + 0.05 : 0;
      const start = Math.floor((y + a) * R) / R;
      out.drawImage(
        src,
        (inset - (src === bank ? offset : 0)) * R,
        sy,
        src.width - 2 * inset * R,
        min(src.height - sy, step * R * stretch),
        x + (src === bank ? 0 : offset),
        start,
        w,
        Math.max(1 / R, Math.floor((y + a + step) * R) / R - start),
      );
    }
    out.globalAlpha = 1;
  }
  function lake(t, p, y, ink, sunX) {
    out.fillStyle = gradient(out, y, H, [
      [0, ink[3]],
      [0.47, ink[4]],
      [1, ink[5]],
    ]);
    out.fillRect(0, y, W, H - y + 1);
    reflection(bank, 0, y, W, H - y, t, 0.9, U * 0.022, y);
    const n = min(W * 1.32, 605);
    out.save();
    for (let j = 0; j < n; j++) {
      const [a, b, d, e, f] = S[j];
      const depth = mod(b + t * 0.012),
        v = 0.08 + depth;
      const x = mod(a - p * v * 0.64 - t * v * 0.026 + 0.006 * sin(t * 1.46 + e * 53)) * W;
      const yy = y + (H - y) * depth ** 1.15;
      const glow = bound(1 - abs(x - sunX) / (0.058 * W + 0.1 * W * v));
      out.fillStyle = j % 3 ? "#ffebae" : "#034552";
      out.globalAlpha = bound(
        (0.11 + 0.11 * sin(t * 2.1 + f * 32) + glow * (0.3 + 0.3 * sin(t * 3 + f * 30))) *
          (0.63 + d * 0.42),
      );
      out.fillRect(x, yy, (0.008 + e * 0.085) * U * v, 0.49 + f * v * 1.33);
    }
    out.restore();
  }
  function flame(ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.12 * cos(7 * t));
    ctx.scale(r, r * (0.96 + 0.11 * sin(8 * t)));
    ctx.fillStyle = "#fff8a4";
    ctx.beginPath();
    ctx.moveTo(0, -1.7);
    ctx.bezierCurveTo(-0.03, -0.87, -1, 0.27, 0, 0.05);
    ctx.bezierCurveTo(0.76, 0.05, 0.22, -1, 0, -1.7);
    ctx.fill();
    ctx.restore();
  }
  function diya(x, y, r, t, alpha) {
    out.save();
    out.globalAlpha = bound(alpha);
    const k = 1 + cos(t * 7 + x) * 0.085;
    glow(out, x, y, r * 3.7 * k, "#fca840", 0.44);
    for (let j = 0; j < 6; j++) {
      const u = sin(t * 2 + j * 7);
      out.fillStyle = "rgba(250,190,85," + (0.55 - 0.086 * j) + ")";
      out.fillRect(
        x - r * 0.48 + u * r * 0.34,
        y + j * r * 0.29,
        r * (0.85 + 0.25 * cos(j + t)),
        0.8,
      );
    }
    out.translate(x, y);
    out.beginPath();
    out.moveTo(-r, -r * 0.48);
    out.quadraticCurveTo(0, r * 0.64, r, -r * 0.48);
    out.closePath();
    out.fillStyle = "#b14629";
    out.fill();
    out.lineWidth = 0.9;
    out.strokeStyle = "#ffbd58";
    out.stroke();
    out.fillStyle = "#ffe395";
    out.beginPath();
    out.ellipse(0, -0.49 * r, r, 0.16 * r, 0, 0, tau);
    out.fill();
    glow(out, 0, -r, r * 1.25, "#ffdb57", 0.77);
    flame(out, 0, -r * 0.5, r * 0.92, t + x);
    out.restore();
  }
  function ripples(x, y, size, t, strength) {
    out.save();
    for (let j = 0; j < 3; j++) {
      const age = mod(0.43 * t + j / 3);
      out.globalAlpha = 0.63 * strength * pow(1 - age, 1.35);
      oval(
        out,
        x - size * 0.12 * age,
        y + size * 0.01 * age,
        size * (0.43 + age * 0.59),
        size * (0.014 + 0.074 * age),
        "#fff4ca",
        1.3,
      );
    }
    out.restore();
  }
  function barge(t, p, y, intro, travel) {
    const a = min(2, p),
      leave = fade(2, 2.76, p),
      arrive = fade(4.2, 5, p);
    if (!(I.boat instanceof Image) || (leave === 1 && !arrive)) return;
    const v = bound(1 - abs(a - 1)),
      home = fade(5, 6, p);
    const size =
      U *
      ([0.91, 0.977, 0.49, 0.45, 0.45, 0.4, 0.86][min(6, floor(p))] * (1 - mod(p)) +
        [0.977, 0.49, 0.45, 0.45, 0.4, 0.86, 0.86][min(6, floor(p))] * mod(p));
    const bw = size,
      bh = (size * I.boat.height) / I.boat.width;
    const move = U * (0.018 * sin(0.67 * t) + 0.13 * sin(a * PI) + 0.036 * sin(home * PI));
    const bx =
      W * 0.5 +
      move +
      0.065 * U * travel +
      W *
        ((1 - intro) * -0.92 +
          (arrive ? -0.99 * (1 - arrive) : 1.02 * leave) -
          0.185 * fade(1, 2, a) * (1 - leave) -
          0.14 * arrive * (1 - home));
    const by =
      max(y + 0.08 * H, H * (0.795 + 0.008 * v - 0.032 * fade(1, 2, a) + 0.037 * home)) +
      1.8 * sin(t * 1.91);
    const top = craft.height / R - 0.014 * bh,
      mid = craft.width / (2 * R);
    boat.clearRect(0, 0, 2 * mid, top + bh);
    boat.save();
    boat.translate(mid, top);
    boat.rotate(0.006 * sin(t * 1.58));
    boat.drawImage(I.boat, -bw / 2, -bh, bw, bh);
    seated(boat, -bw / 2, -bh, bw, bh, t);
    boat.restore();
    const x = bx - mid;
    // Curling ripples trail the stern as the boat gets under way.
    if (abs(travel) > 0.05 || intro < 1) {
      out.save();
      const speed = max(abs(travel), 1 - intro);
      for (let i = 0; i < 28; i++) {
        const age = mod(t * 1.1 + S[i][1]),
          xx = bx - bw * (0.435 + age * 0.46 * speed);
        const yy = by + bw * age * (S[i][2] - 0.35) * 0.126;
        out.globalAlpha = speed * (1 - age) * 0.78;
        oval(out, xx, yy, bw * (0.004 + 0.022 * age), 0.55, "#fff7d1", 1.15);
      }
      out.restore();
    }
    ripples(bx, by, bw, t, 0.84);
    reflection(craft, x, by - 2, 2 * mid, min(H - by + 3, bh * 0.85), t, 0.78, bw * 0.033, top - 3);
    out.drawImage(craft, x, by - top, 2 * mid, craft.height / R);
    const f = fade(2, 3, p);
    for (const lamp of [0.074, 0.85])
      glow(
        out,
        bx + (lamp - 0.5) * bw,
        by - 0.38 * bh,
        bw * 0.052,
        "#ffcf66",
        0.34 + 0.38 * f + 0.15 * sin(4 * t),
      );
  }
  function petalShower(t, p, y) {
    const near = bound(1 - abs(p - 1)),
      garden = bound(1 - abs(p - 2));
    const weight = near + 0.95 * garden + bound(1 - abs(p - 4)) * 0.82;
    if (weight < 0.003) return;
    out.save();
    for (let j = 0; j < 55; j++) {
      const [a, b, d, e, f] = S[j + 35],
        life = mod(t * (0.083 + 0.09 * e) + b);
      let yy = y * 1.32 * life;
      let xx = W * mod(a - p * 0.2 + life * 0.17 + 0.038 * sin(t + d * 19));
      const k = U * (0.003 + 0.011 * f);
      out.save();
      out.globalAlpha = weight * (0.55 + 0.35 * d) * fade(0, 0.12, life) * fade(1, 0.81, life);
      if (abs(xx / W - 0.5) < 0.32 && yy < 0.36 * H) out.globalAlpha *= 0.24;
      out.translate(xx, yy);
      out.rotate(t * 2 + d * 32);
      out.scale(k, 0.6 * k * sin(t * 3.24 + f * 32));
      out.fillStyle = garden > 0.5 && j % 2 ? "#ffb431" : j % 3 ? "#dc4062" : "#ff9c94";
      out.beginPath();
      out.moveTo(-1, 0);
      out.bezierCurveTo(-0.5, -1.4, 1.2, -0.92, 1, 0.45);
      out.bezierCurveTo(0.44, 1.02, -0.8, 0.98, -1, 0);
      out.fill();
      out.restore();
    }
    out.restore();
  }
  // Flowers, swinging strands of marigolds and joined pairs of butterfly wings.
  function gardenDetails(t, p) {
    const k = 1 - smooth(abs(p - 2));
    if (k < 0.001) return;
    out.save();
    for (let side of [-1, 1]) {
      out.save();
      if (side === 1) {
        out.translate(W, 0);
        out.scale(-1, 1);
      }
      out.translate((k - 1) * U * 0.3, 0);
      out.globalAlpha = k;
      for (let n = 0; n < 3; n++) {
        let x = (0.024 + n * 0.054) * U + max(0, W * 0.5 - U * 0.68),
          L = H * (0.29 - 0.048 * n + 0.015 * side);
        out.save();
        out.translate(x, 0);
        out.rotate(0.038 * sin(t * 1.35 + n * 0.8 + side * 7) + 0.14 * (p - 2));
        out.strokeStyle = "#ac712a";
        out.lineWidth = 0.6;
        out.beginPath();
        out.moveTo(0, 0);
        out.lineTo(0, L);
        out.stroke();
        const count = floor(L / (0.012 * U));
        for (let j = 0; j < count; j++) {
          const r = 0.0062 * U,
            yy = (j * L) / count;
          const b =
            j % 6 < 4 ? ["#bb5016", "#eb8412", "#ffcb4c"] : ["#832832", "#b93948", "#fa8375"];
          dot(out, 0, yy, r, b[0]);
          dot(out, -r * 0.47, yy - r * 0.2, r * 0.88, b[1]);
          dot(out, -r * 0.69, yy - r * 0.52, r * 0.42, b[2]);
        }
        const r = U * 0.016;
        out.translate(0, L);
        out.beginPath();
        out.moveTo(-r * 1.05, r * 0.64);
        out.quadraticCurveTo(-r * 0.61, 0, -r * 0.62, -r * 0.63);
        out.quadraticCurveTo(0, -r * 1.16, r * 0.62, -r * 0.63);
        out.quadraticCurveTo(r * 0.61, 0, r * 1.05, r * 0.64);
        out.closePath();
        out.fillStyle = "#b47527";
        out.fill();
        out.strokeStyle = "#ffcd59";
        out.lineWidth = 1;
        out.stroke();
        dot(out, 0, r * 0.98, r * 0.28, "#dd9525");
        dot(out, -r * 0.29, -r * 0.18, r * 0.29, "#ffdf85");
        out.restore();
      }
      out.restore();
    }
    for (let i = 0; i < 6; i++) {
      const f = t * 0.92 + i * 2.4;
      const x =
        W * (0.5 + 0.385 * sin(0.55 * f + i * 0.153)) + U * (0.04 * sin(f * 2.2) - 0.45 * (p - 2));
      const y = H * (0.437 + 0.048 * cos(f) + 0.018 * sin(3 * f) + 0.01 * i);
      out.save();
      out.translate(x, y);
      out.rotate(0.83 * cos(f * 0.55));
      out.globalAlpha = k;
      const r = U * (0.013 + (0.009 * (i % 3)) / 2);
      for (let side of [-1, 1]) {
        out.save();
        out.scale(side * r * (0.56 + 0.44 * sin(15 * f + i)), r);
        out.fillStyle = i % 2 ? "#fa9236" : "#188b8e";
        out.strokeStyle = "#67232c";
        out.lineWidth = 0.12;
        out.beginPath();
        out.moveTo(0, 0);
        out.bezierCurveTo(0.8, -1.5, 1.85, -0.97, 0.63, 0.03);
        out.bezierCurveTo(1.35, 0.72, 0.38, 1.14, 0, 0);
        out.fill();
        out.stroke();
        dot(out, 0.71, -0.54, 0.14, "#ffefb2");
        out.restore();
      }
      out.restore();
    }
    out.restore();
  }
  function border(t, p, intro, travel) {
    const night = fade(2, 3, p);
    const left = min(0.56 * W, 0.48 * H),
      span = min(W * 0.49, H * 0.39),
      flowers =
        1 - 0.52 * fade(0.1, 0.92, p) + 0.33 * bound(1 - abs(p - 2)) + 0.34 * bound(1 - abs(p - 6));
    for (let side = 0; side < 2; side++) {
      out.save();
      out.translate(side ? W : 0, 0);
      if (side) out.scale(-1, 1);
      const shift = (0.1 * cos(PI * (p + side)) - 0.1) * left;
      out.translate(shift - 0.13 * left, -left * 0.065);
      out.rotate(0.012 * sin(0.86 * t + side) + travel * 0.07);
      out.globalAlpha = 0.98 - night * 0.34;
      out.drawImage(I.branch, 0, 0, left * 1.17, left * 0.78);
      out.restore();
      out.save();
      out.translate(side ? W : 0, H);
      if (side) out.scale(-1, 1);
      out.translate(
        span *
          (-0.68 +
            0.45 * flowers +
            0.019 * sin(t * 0.75 + side) +
            0.09 * travel -
            0.4 * (1 - intro)),
        span * (0.14 + 0.15 * (1 - flowers) + 0.05 * side),
      );
      out.rotate(0.024 * sin(0.73 * t + side * 13));
      out.globalAlpha = 1 - 0.33 * night;
      out.drawImage(I.lotus, 0, -span * 0.94, span, span * 0.96);
      out.restore();
    }
  }
  function render(time, p, intro = 1, travel = 0, reduce = false) {
    if (!imagesReady || !W || !H) return;
    const t = reduce ? (p === 3 ? 1.08 : p === 4 ? 4 : 6.5) : time,
      ink = light(p),
      night = fade(2, 3, p);
    const stops = [0.591, 0.59, 0.636, 0.667, 0.702, 0.668, 0.575];
    const idx = min(5, floor(p));
    const y = (waterline = H * mix(stops[idx], stops[idx + 1], p - idx));
    skyAndScene();
    function skyAndScene() {
      const sx = sky(t, p, y, ink, night, reduce);
      shore(t, p, y, night);
      out.drawImage(bank, 0, 0, W, H);
      lake(t, p, y, ink, sx);
    }
    const lamps = fade(2.42, 3, p),
      party = fade(5, 6, p);
    if (lamps > 0.001)
      for (let j = 0; j < 34; j++) {
        const [a, b, d] = S[j + 241],
          v = mod(b + t * 0.014);
        const x = mod(a - p * (0.3 + 0.36 * v) - t * (0.009 + 0.013 * v)) * W;
        const z = y + (H - y) * v * 0.91;
        diya(
          x,
          z,
          U * (0.003 + 0.018 * v ** 2) * (0.7 + 0.65 * d),
          t,
          lamps * fade(1, 0.7, v) * (0.8 + party * 0.2) * fade(0, 0.065, v),
        );
      }
    // A guest's light travels away from the hull on its own strip of water.
    for (let j = drops.length - 1; j >= 0; j--) {
      const { x, depth, when } = drops[j],
        age = time - when;
      if (age >= 10) {
        drops.splice(j, 1);
        continue;
      }
      const xx = x * W - (reduce ? 0 : age * U * 0.009);
      const yy = y + depth * (H - y) * (reduce ? 1 : 1 - 0.007 * age);
      if (!reduce && age < 2.6) ripples(xx, yy, 0.12 * U, age, fade(2.6, 1, age));
      diya(xx, yy, U * 0.028 * (reduce ? 1 : fade(0, 0.5, age)), t, fade(10, 7, age));
    }
    barge(t, p, y, intro, travel);
    gardenDetails(t, p);
    petalShower(t, p, y);
    out.fillStyle = gradient(out, 0.77 * H, H, [
      [0, "#031d2800"],
      [1, "#001b317a"],
    ]);
    out.fillRect(0, 0.77 * H, W, H * 0.23 + 1);
    border(t, p, intro, travel);
  }
  function floatLight(x, y, when) {
    if (y < waterline) return false;
    drops.push({ x: x / W, depth: bound((y - waterline) / (H - waterline), 0.06, 0.92), when });
    if (drops.length > 10) drops.shift();
    return true;
  }
  return { ready, resize, render, floatLight };
}

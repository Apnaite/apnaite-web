// Reef. The jelly bells displace water once per stroke. Their filaments
// advect with the pulse, and the fish use a travelling spine wave.
export default function createScene() {
  const { min, max, abs, sin, cos, sqrt, PI } = Math,
    tau = 2 * PI;
  const mod = (x) => x - Math.floor(x),
    sat = (x) => max(0, min(1, x));
  const ramp = (x, a, b) => {
    const u = sat((x - a) / (b - a));
    return u * u * (3 - u * 2);
  };
  let seed = 17235;
  const bubbles = Array.from({ length: 193 }, () =>
    Array.from({ length: 5 }, () => (seed = (seed * 16807) % 2147483647) / 2147483647),
  );
  const blue = "#8eefff",
    gold = "#ffe6a5",
    white = "#fffbef";
  function draw(c, t, d, assets) {
    const f = (a, b) => ramp(t, a, b);
    const motion = (s, e) => f(s, s + 0.9) - f(e - 0.64, e);
    const wash = (obj, ...stops) => {
      stops.forEach((col, i) => obj.addColorStop(i / (stops.length - 1), col));
      return obj;
    };
    const grad = (x, y, a, b, ...stops) => wash(c.createLinearGradient(x, y, a, b), ...stops);
    const rad = (x, y, r, ...stops) => wash(c.createRadialGradient(x, y, 0, x, y, r), ...stops);
    function fill(k) {
      c.fillStyle = k;
      c.fill();
    }
    function stroke(k, w = 1) {
      c.lineWidth = w;
      c.strokeStyle = k;
      c.stroke();
    }
    function oval(x, y, a, b, k, rot = 0) {
      c.beginPath();
      c.ellipse(x, y, a, b, rot, 0, tau);
      fill(k);
    }
    function halo(x, y, r, k, p = 1) {
      c.save();
      c.globalCompositeOperation = "screen";
      c.globalAlpha *= sat(p);
      c.fillStyle = rad(x, y, r, k, k + "00");
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();
    }
    function glint(x, y, h, a = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(t * 0.22);
      c.globalAlpha *= a;
      halo(0, 0, h, "#b4e7f2", 0.65);
      c.beginPath();
      c.moveTo(-h, 0);
      c.quadraticCurveTo(0, -1, 0, -1.35 * h);
      c.quadraticCurveTo(0, 0, h, 0);
      c.quadraticCurveTo(0, 1, 0, 1.35 * h);
      c.quadraticCurveTo(0, 0, -h, 0);
      fill("#ffffed");
      c.restore();
    }
    c.drawImage(assets["reef-lagoon.webp"], 0, 0, 720, 1280);
    // Ripple shafts break up at the moving waterline.
    c.save();
    c.globalCompositeOperation = "screen";
    for (let j = 0; j < 21; j++) {
      const [a, b, k] = bubbles[j];
      const x = 188 + 356 * a + 20 * sin(t * 1.71 + j),
        w = 6 + 27 * k,
        w2 = 2.35 * w;
      const dx = x + 630 * (a - 0.5) + 52 * sin(t * 0.63 + 0.7 * j);
      c.globalAlpha = 0.05 + 0.12 * b + 0.03 * cos(t * 2 + j);
      c.beginPath();
      c.moveTo(x - w, 0);
      c.lineTo(x + w, 0);
      c.lineTo(dx + w2, 887);
      c.lineTo(dx - w2, 887);
      fill(grad(x, 17, dx, 841, "#f0ffd7", "#48e0f183", "#299cf900"));
    }
    for (let i = 0; i < 35; i++) {
      c.beginPath();
      for (let j = 0; j <= 16; j++) {
        const x = (720 * j) / 16;
        c.lineTo(
          x,
          i * 2 + 6 * sin(j * 1.6 + i * 0.41 + t * 2.1) + 8 * cos(j * 0.81 + i * 0.8 - t * 1.61),
        );
      }
      c.globalAlpha = 0.15 + 0.12 * sin(i + t * 1.2);
      stroke("#b3f6eb", 0.8);
    }
    c.restore();
    c.save();
    const deep = 0.18 + 0.18 * f(3.4, 5) - 0.11 * f(17, 19);
    c.fillStyle = grad(0, 0, 0, 1190, "#00172f00", "#00152e", "#051f4600");
    c.globalAlpha = deep;
    c.fillRect(0, 0, 720, 1280);
    c.restore();
    for (let j = 0; j < bubbles.length; j++) {
      const [a, b, k, z, e] = bubbles[j];
      const age = mod(k + t * (0.022 + e * 0.061)),
        x = 720 * a + sin(8 * age + 11 * z + t * 1.2) * (2 + e * 19),
        y = 1299 - 1320 * age;
      c.save();
      c.globalAlpha =
        (0.18 + 0.63 * b) * (0.76 + 0.24 * sin(t * 2 + z * tau)) * (x > 120 && x < 600 ? 0.55 : 1);
      const r = j % 8 ? (2.42 + e) * e : 4 + 8 * e;
      if (j % 8) {
        oval(x, y, r, r, j % 3 ? "#acf5f0" : "#ffeca9");
        if (e > 0.85) halo(x, y, r * 3.8, blue, 0.48);
      } else {
        oval(x, y, r, r, rad(x, y, r, "#0782ae00", "#008aba12", "#a0f7eb87"));
        stroke("#8ddbe9", 0.72);
        oval(x - r * 0.38, y - r * 0.51, r * 0.31, r * 0.13, "#eafffd", -0.8);
        oval(x + r * 0.63, y + r * 0.3, r * 0.15, r * 0.1, white, -0.8);
      }
      c.restore();
    }

    function jelly(x, y, size, angle, age, warm, alpha) {
      if (y < -442 * size || y > 1280 + 140 * size || alpha < 0.01) return;
      const pulse = sin(age),
        q = 0.5 + 0.5 * pulse,
        wide = 110 - 18 * q,
        tall = 69 + 17 * q;
      const glow = warm ? "#fe8fc2" : "#47fdef";
      const edge = warm ? "#fff0d1" : "#e2fff1",
        inner = warm ? "#f29dbd" : "#76fdf2",
        shadow = warm ? "#b53c89" : "#0e8dbd";
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      c.globalAlpha *= alpha;
      c.lineCap = "round";
      c.lineJoin = "round";
      if (size < 0.55) {
        c.beginPath();
        for (let i = 0; i < 11; i++) {
          const base = wide * (0.166 * i - 0.83),
            h = 210 + 119 * sin(i + 1) ** 2;
          c.moveTo(base, 0);
          for (let j = 1; j <= 14; j++) {
            const wave = age - j * 0.64,
              dh = (j * h) / 14;
            c.lineTo(
              base * (1 - 0.031 * j) + 13 * sin(wave + 0.32 * i) + j * 1.1 * cos(wave * 0.57),
              dh,
            );
          }
        }
        stroke(grad(0, 0, 0, 330, inner, edge + "00"), 1.8);
        c.beginPath();
        c.moveTo(-wide, 0);
        c.bezierCurveTo(-wide, -tall * 1.35, wide, -tall * 1.35, wide, 0);
        c.quadraticCurveTo(0, 31, -wide, 0);
        fill(grad(0, -tall, 0, 13, edge, inner, shadow, inner));
        stroke(edge, 1.9);
        c.beginPath();
        for (let j = -5; j <= 5; j++) {
          const u = j / 6;
          c.moveTo(0, -tall);
          c.quadraticCurveTo(wide * u, -tall, wide * u, 8);
        }
        stroke(edge + "8b", 2);
        c.restore();
        return;
      }
      halo(0, -44, 184, glow, 0.27);
      halo(0, 33, 194, inner, 0.12);
      // A bundle of long hairline tentacles and four folded, iridescent oral arms.
      for (let j = 0; j < 23; j++) {
        const [a, b, m, h] = bubbles[j];
        const u = j / 22 - 0.5,
          ox = u * 1.67 * wide;
        const end = (0.96 - abs(u) * 0.55) * (251 + 154 * m);
        let pts = [],
          width = j % 6 === 2 ? 15 : 1.2;
        for (let i = 0; i <= 32; i++) {
          const v = i / 32,
            dy = end * v;
          const wave = age - dy * 0.025,
            tail = 13 * sin(wave * 0.58 + b * 5) + 7 * cos(wave * 1.22 + a * 5);
          const px =
            ox * (1 - v * 0.62) +
            sin(wave * 0.7 + h * 7) * 5 +
            tail * v +
            v * v * 23 * sin(age * 0.37 + u * 0.6 - v * 4);
          const py = dy + 7 * cos(wave) * v + 19 * abs(u);
          pts.push([px, py]);
        }
        if (width > 2) {
          c.beginPath();
          for (const s of [-1, 1])
            for (let i = 0; i <= 32; i++) {
              const n = s < 0 ? i : 32 - i,
                P = pts[n],
                z = n / 32,
                off = width * (1 - z) ** 0.6;
              c.lineTo(
                P[0] + s * off * (0.8 + 0.28 * cos(age + n * 1.62 + s * 0.7)),
                P[1] + 6 * sin(n * 1.3 + age) * z,
              );
            }
          c.closePath();
          fill(grad(0, 0, 0, end, inner + "ab", shadow + "77", inner + "16", edge + "00"));
          stroke(grad(0, 0, 0, end, edge + "ab", inner + "66", edge + "00"), 0.95);
          c.beginPath();
          pts.forEach(([x, y], i) => c.lineTo(x + 7 * sin(1.23 * i + age) * (1 - i / 32), y));
          stroke(grad(0, 0, 0, end, edge + "ea", inner + "62", edge + "00"), 2.3);
        } else {
          c.beginPath();
          for (const p of pts) c.lineTo(...p);
          stroke(grad(0, 0, 0, end, inner + "c6", edge + "89", shadow + "00"), 0.51 + 1.12 * h);
        }
      }
      // Centres shine through the translucent inner canopy.
      const edgeY = (u) => 17 * sqrt(max(0, 1 - u * u)) + 4 * sin(10 * PI * u + age * 0.8);
      oval(0, 3, wide, 21, grad(0, -17, 0, 20, shadow + "ab", inner + "aa", shadow + "30"));
      stroke(inner + "a1", 1.6);
      halo(0, -13, 65, inner, 0.5);
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * tau + age * 0.12,
          x = cos(a) * 61,
          y = sin(a) * 14;
        oval(
          x,
          y - 6,
          10,
          22,
          grad(x, y - 27, x, y + 14, inner + "18", edge + "cc", inner + "10"),
          cos(a) * 0.65,
        );
      }
      c.beginPath();
      c.moveTo(-wide, 0);
      c.bezierCurveTo(-wide + 3, -tall * 0.83, -wide * 0.41, -tall, 0, -tall);
      c.bezierCurveTo(wide * 0.41, -tall, wide - 3, -tall * 0.83, wide, 0);
      for (let j = 50; j >= -50; j--) c.lineTo((j / 50) * wide, edgeY(j / 50));
      c.closePath();
      fill(
        grad(0, -tall, 0, 16, edge + "de", inner + "9d", shadow + "a5", inner + "85", edge + "c2"),
      );
      stroke(edge + "d6", 1.73);
      c.save();
      c.clip();
      for (let j = -12; j <= 12; j++) {
        const u = j / 12;
        c.beginPath();
        c.moveTo(10 * u, -tall);
        c.bezierCurveTo(wide * u * 0.85, -tall, wide * u, -28, wide * u, edgeY(u));
        stroke(j % 3 === 0 ? edge + "9e" : edge + "53", j % 3 === 0 ? 1.93 : 0.89);
      }
      for (let i = 0; i < 75; i++) {
        const [a, b, z] = bubbles[i],
          x = (a - 0.5) * wide * 2,
          y = 23 - (tall + 28) * b;
        oval(x, y, z + 1, z + 1, edge + "b5");
      }
      c.restore();
      for (let j = -20; j < 21; j++) {
        const u = j / 20;
        oval(wide * u, edgeY(u), j % 2 ? 1.5 : 2.3, 2, edge);
      }
      oval(-17, -tall * 0.79, 33, 4.4, edge + "c0", -0.14);
      glint(-58, -tall * 0.72, 14, 0.55 + 0.42 * pulse);
      c.restore();
    }
    function fish(x, y, r, heading, beat, hot, opacity) {
      if (x < -160 || x > 880 || y < 0 || y > 1390) return;
      c.save();
      c.translate(x, y);
      c.scale(heading > 1.7 ? -r : r, r);
      c.rotate(heading > 1.7 ? PI - heading : heading);
      c.globalAlpha *= opacity;
      const h = hot ? "#ffa849" : "#70dfe5",
        l = hot ? "#f56227" : "#006a99",
        lit = hot ? "#fff6ad" : "#efffe3";
      const flex = (u) => 9 * sin(beat - u * 4) * u * u;
      const tail = flex(1);
      c.beginPath();
      c.moveTo(-23, tail);
      c.bezierCurveTo(-29, tail - 6, -41, tail - 11, -47, tail - 15);
      c.quadraticCurveTo(-39, tail, -47, tail + 16);
      c.quadraticCurveTo(-33, tail + 12, -23, tail + 2);
      fill(grad(-42, 0, -22, 0, h + "ee", l));
      stroke(lit, 0.64);
      const top = [0, 7, 11, 12, 12, 11, 9, 7, 4, 2, 0];
      c.beginPath();
      for (const s of [1, -1])
        for (let i = 0; i <= 10; i++) {
          const n = s === 1 ? i : 10 - i,
            u = n / 10;
          c.lineTo(30 - u * 60, flex(u) + s * top[n]);
        }
      c.closePath();
      fill(grad(0, -12, 0, 13, l, h, lit, h));
      stroke(lit, 0.79);
      oval(17, -3, 2.75, 2.75, "#18282d");
      oval(17.7, -4, 1, 1, white);
      c.beginPath();
      c.moveTo(8, -3);
      c.quadraticCurveTo(-4, 1, -7, 11 + 3 * sin(beat));
      c.lineTo(9, 3);
      fill(l + "94");
      stroke(lit, 0.5);
      c.restore();
    }
    function shoal(u, x0, y0, dir, qty, size, hot) {
      if (u < 0 || u > 1) return;
      for (let i = 0; i < qty; i++) {
        const [a, b, z, k] = bubbles[i];
        const p = u * 1.73 - 0.34 - 0.41 * a;
        const x = x0 + dir * (p * 1280),
          y = y0 + 188 * cos(5 * p + 1) + 132 * (b - 0.5) + sin(t * 3 + a * 9) * 21;
        const angle = dir === 1 ? -0.44 * sin(p * 5 + 1) : PI + 0.46 * sin(p * 5 + 1);
        fish(
          x,
          y,
          size * (0.52 + 0.98 * z),
          angle,
          t * 9 + a * tau,
          hot || k < 0.15,
          0.31 + 0.65 * z,
        );
      }
    }
    // Farther colonies, scale- and current-dependent velocity.
    for (let i = 0; i < 8; i++) {
      const [, b, z, h, r] = bubbles[i + 41],
        age = mod(b + t * (0.039 + z * 0.029)),
        stroke = t * (2 + z) + b * tau;
      jelly(
        i % 2 ? 42 + 71 * h + 31 * cos(t + i) : 622 + 90 * h + 23 * sin(t * 1.06 + i),
        1430 - age * 1670 + 10 * cos(stroke),
        0.26 + z * 0.27,
        0.16 * cos(stroke * 0.36),
        stroke,
        i % 2,
        0.15 + 0.23 * r,
      );
    }
    shoal(t / 5, -70, 403, 1, 39, 0.41, false);
    shoal((t - 4) / 6, 831, 1003, -1, 32, 0.86, true);
    shoal((t - 12.1) / 5, -69, 288, 1, 23, 0.56, true);
    shoal((t - 16.39) / 5.98, 819, 942, -1, 29, 0.7, false);
    function pearl(x, y, s, shine) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      halo(0, 0, 128, "#efbd9e", 0.38);
      halo(0, 0, 71, "#ffedb9", 0.85);
      const g = c.createRadialGradient(-14, -17, 0, -2, -3, 42);
      wash(g, "#fffffa", "#fffce7", "#f1ceb6", "#ab8caf", "#5293a8", "#ffe9c6");
      oval(0, 0, 41, 41, g);
      stroke("#fff4b3", 1.1);
      oval(-16, -18, 12, 8, "#ffffffb5", -0.8);
      glint(-23, -27, 29, shine);
      c.restore();
    }
    function shell(y, a) {
      const q = clampAngle(a);
      c.save();
      c.translate(360, y);
      halo(0, -116, 332, "#3bd5e5", 0.23);
      function fan(top) {
        const extent = top ? 216 : 188;
        const at = (u, v) => {
          const r = u * 1.13,
            dist = extent * v * (0.91 + 0.09 * cos(3 * r));
          const z = cos(r) * dist;
          const x = sin(r) * dist * (top ? 1.09 : 1);
          const hh = top ? -sin(q) * z : z * 0.35;
          const dep = top ? cos(q) * z : z;
          const perspective = 640 / (640 - dep);
          return [x * perspective, (hh - 52 * v * (1 - v) * cos(r)) * perspective];
        };
        for (let i = 0; i < 19; i++) {
          const u = (i - 9) / 9.5,
            a = u - 0.0527,
            b = u + 0.0527;
          const p = at(a, 0.955),
            Q = at(b, 0.955),
            m = at(u, 1.06);
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(...at(a, 0.47), ...p);
          c.quadraticCurveTo(...m, ...Q);
          c.quadraticCurveTo(...at(b, 0.48), 0, 0);
          fill(
            grad(
              ...p,
              ...Q,
              ...(top
                ? ["#803870", "#f5ad96", "#ffe2af", "#b9688b"]
                : ["#934366", "#fac28b", "#ffe0b3", "#d96e68"]),
            ),
          );
          stroke("#ffe6b5", 1.3);
          for (const v of [0.55, 0.75, 0.88]) {
            c.beginPath();
            c.moveTo(...at(a, v));
            c.quadraticCurveTo(...at(u, v + 0.027), ...at(b, v));
            stroke("#fff9dda1", 1);
          }
          oval(...at(u, 0.938), 2.4, 2.4, white);
        }
      }
      fan(false);
      fan(true);
      if (q > 0.02) {
        c.save();
        c.globalAlpha *= ramp(q, 0.02, 0.47);
        halo(0, -68, 208, "#f69782", 0.52);
        pearl(
          0,
          -16 - a * 112 - 8 * sin(t * 2),
          a * (0.91 + 0.07 * sin(t * 2)),
          0.55 + 0.44 * cos(t * 4),
        );
        c.restore();
      }

      c.restore();
    }
    function clampAngle(a) {
      return -0.28 + 1.98 * a;
    }
    const pulse = 3.32 * t;
    jelly(
      325 + 96 * sin(0.76 * t),
      716 - 52 * t - 695 * f(2.93, 5.95) + 22 * cos(pulse),
      1.54 + 0.12 * cos(0.82 * t),
      0.21 * cos(t * 1.08),
      pulse,
      true,
      1 - f(4.12, 5.65),
    );
    jelly(
      597 + 116 * cos(t * 0.8),
      1322 - (t - 5.23) * 168 + 16 * cos(2.83 * t),
      0.92,
      -0.26,
      2.83 * t,
      false,
      motion(4, 12.96),
    );
    if (t > 9.12 && t < 15.52)
      shell(
        921 + 536 * (1 - f(9.12, 10.67)) + 506 * f(14.13, 15.52) + 10 * sin(t * 2.3),
        f(10.2, 12.3),
      );
    jelly(
      68 + 50 * cos(t) - 99 * (f(16.26, 17.12) - f(18.36, 19.2)),
      1252 - 193 * (t - 13.85) + 19 * sin(pulse),
      0.8,
      0.39 * sin(t * 0.7),
      pulse,
      true,
      motion(13, 21.65),
    );
    jelly(
      648 + 44 * cos(t * 0.96) + 98 * (f(16.4, 17.2) - f(18.74, 19.5)),
      1192 - 172 * (t - 14.35) + 17 * cos(pulse),
      0.87,
      -0.18,
      pulse + 0.7,
      false,
      motion(13, 22.5),
    );
    for (let j = 0; j < 2; j++)
      jelly(
        360 + (j ? -1 : 1) * (119 + 23 * sin(t * 1.76)),
        1170 - 77 * (t - 20) + 10 * cos(pulse + j * 2) + j * 34,
        0.93,
        j ? 0.18 : -0.21,
        pulse - 0.44 + j,
        0.1 < j,
        motion(18.75, 26),
      );
    // Luminous editorial type is brought up through refracted light.
    function lineOf(s, y, size, family, color, w, spacing = 0) {
      c.save();
      c.font = size + 'px "' + family + '"';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = color;
      c.letterSpacing = spacing + "px";
      c.shadowColor = "#00152e";
      c.shadowBlur = 16;
      c.shadowOffsetY = 3;
      c.fillText(s, 360, y, w);
      c.restore();
    }
    function cue(a, b, y, draw) {
      const alpha = motion(a, b);
      if (alpha <= 0.001) return;
      c.save();
      c.globalAlpha *= alpha;
      c.translate(0, y + 25 * (1 - alpha));
      c.fillStyle = rad(360, 0, 346, "#001535a8", "#001b3b00");
      c.fillRect(0, -346, 720, 692);
      draw();
      c.restore();
    }
    const tag = (s, y) => lineOf(s.toUpperCase(), y, 23, "Arial", gold, 592, 5);
    function jewels(y) {
      const u = 0.83 + 0.14 * cos(2.4 * t);
      c.save();
      c.translate(360, y);
      const g = grad(-170, 0, 170, 0, "#ffefcd00", white, "#ffefcd00");
      c.beginPath();
      c.moveTo(-179, 0);
      c.lineTo(179, 0);
      stroke(g, 0.85);
      for (let i = -3; i <= 3; i++) {
        const r = (4 - abs(i)) ** 1.86 * u;
        oval(
          i * 27,
          0,
          r,
          r,
          rad(i * 27 - r * 0.28, -0.3 * r, r * 1.3, "#fffeea", "#ffc882", "#f37873"),
        );
      }
      glint(0, -2, 27, u);
      c.restore();
    }
    cue(-1, 3.82, 294, () => {
      tag("You are invited", -83);
      lineOf(d.welcome, 16, 119, "FilmScript", white, 600);
      jewels(128);
    });
    cue(4.18, 9.92, 563, () => {
      tag("The " + d.occasion + " of", -242);
      lineOf(d.first, -111, 165, "FilmScript", white, 608);
      lineOf("&", -2, 66, "FilmItalic", gold, 84);
      lineOf(d.second, 117, 165, "FilmScript", white, 602);
      jewels(258);
    });
    cue(9.83, 14.72, 378, () => {
      tag("Save the date", -115);
      lineOf(d.date, -21, 77, "FilmSerif", white, 610);
      lineOf(d.time, 72, 63, "FilmItalic", white, 553);
      jewels(159);
    });
    cue(14.7, 19.54, 565, () => {
      tag("Join us at", -122);
      lineOf(d.venue, -12, 84, "FilmSerif", white, 615);
      lineOf(d.city, 83, 56, "FilmItalic", white, 572);
      jewels(182);
    });
    cue(19.54, 25.47, 445, () => {
      tag(d.closing, -126);
      lineOf(d.first + " & " + d.second, 0, 128, "FilmScript", white, 617);
      lineOf(d.date + "   ·   " + d.time, 122, 43, "FilmItalic", white, 611);
      jewels(204);
    });
  }
  return draw;
}

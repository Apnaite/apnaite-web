// Heera | A solitaire assembles, photographed from the crown to the gallery.
// Right handed coordinates. The observer sits on +Z, looking down the optical axis.
export default function createScene() {
  const { sin, cos, PI, abs, min, max, sqrt, round, exp, floor, pow } = Math,
    T = 2 * PI;
  const clamp = (x) => min(1, max(0, x)),
    ease = (x) => ((x = clamp(x)), x * x * x * (10 + x * (-15 + x * 6)));
  const phase = (t, a, b) => ease((t - a) / (b - a)),
    mix = (a, b, s) => a + (b - a) * s;
  const random = (i) => {
    const n = sin(928.29 + i * 879.2) * 8713.521;
    return n - floor(n);
  };
  const add = ([a, b, c], [d, e, f]) => [a + d, b + e, c + f],
    sub = ([a, b, c], [d, e, f]) => [a - d, b - e, c - f];
  const mult = ([a, b, c], m) => [a * m, b * m, c * m],
    dot = ([a, b, c], [d, e, f]) => a * d + b * e + c * f;
  const norm = (v) => mult(v, 1 / sqrt(dot(v, v) || 1));
  const cross = ([a, b, c], [d, e, f]) => [b * f - e * c, c * d - a * f, a * e - b * d];
  function rotate(ax, ay, az) {
    const X = cos(ax),
      x = sin(ax),
      Y = cos(ay),
      y = sin(ay),
      Z = cos(az),
      z = sin(az);
    return ([i, j, k]) => {
      const h = j * X - k * x,
        v = j * x + k * X,
        l = i * Y + y * v;
      return [l * Z - h * z, l * z + h * Z, -i * y + v * Y];
    };
  }
  const rgb = (r, g, b) => "rgb(" + round(r) + "," + round(g) + "," + round(b) + ")";
  const reflect = (ray, n) => sub(ray, mult(n, 2 * dot(ray, n)));
  const keyLight = norm([-0.38, -0.7, 1]),
    sideLight = norm([1, 0.34, 0.3]),
    backLight = norm([0.1, -0.6, -0.9]);
  function softbox(x, w) {
    return 1 / (1 + (x / w) ** 4);
  }
  function metal(n, t, p) {
    const v = norm([p[0] / 1100, p[1] / 1100, -1]),
      r = reflect(v, n);
    const s = r[1] + 0.19 * r[0] + 0.11 * cos(t - 2 * r[2]);
    const warm = softbox(s, 0.21) * 0.76 + softbox(r[0] + 0.7, 0.083) * 0.78;
    const l =
      warm +
      0.92 * softbox(s + 0.54, 0.16) +
      1.35 * softbox(s - 0.48, 0.265) +
      0.4 * softbox(s - 0.85, 0.025);
    const depth = 0.9 + 0.14 * min(1, abs(p[1]) / 110),
      white = clamp((l - 0.85) * 2.3);
    return rgb(
      (58 + l * 230) * depth,
      (23 + 153 * l + white * 70) * depth,
      (8 + 68 * l + 137 * white) * depth,
    );
  }
  // Brilliant cut. A triangular star surrounds the octagonal table,
  // then a kite and pair of upper girdles on each of the eight sides.
  function cut(n) {
    const v = (a, h, r) => [sin(a) * r, h, cos(a) * r];
    const a = (i) => v((T * i) / n, -0.34, 0.575),
      b = (i) => v((T * (i + 0.5)) / n, -0.234, 0.799);
    const g = (i) => v((T * i) / n, -0.022, 1),
      f = (i) => v((T * i) / n, 0.031, 1),
      d = [0, 0.85, 0];
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(
        [a(i), a(i + 1), b(i)],
        [b(i - 1), a(i), b(i), g(i)],
        [g(i), b(i), g(i + 0.5)],
        [g(i + 0.5), b(i), g(i + 1)],
        [g(i), g(i + 0.5), f(i + 0.5), f(i)],
        [g(i + 0.5), g(i + 1), f(i + 1), f(i + 0.5)],
        [f(i), f(i + 0.5), d],
        [f(i + 0.5), f(i + 1), d],
        [a(i), [0, -0.34, 0], a(i + 1)],
      );
    }
    return out;
  }
  const cutStone = cut(8),
    facetId = new Map(cutStone.map((face, i) => [face, i]));
  function halo(c, x, y, w, rgb, a = 1, ratio = 1) {
    c.save();
    c.translate(x, y);
    c.scale(1, ratio);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = g;
    c.fillRect(-w, -w, w * 2, w * 2);
    c.restore();
  }
  function flash(c, x, y, r, a, t) {
    if (r < 1 || a < 0.01) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= a;
    c.translate(x, y);
    halo(c, 0, 0, r * 0.65, "157,233,255", 0.42);
    halo(c, 0, 0, r * 0.26, "255,255,245", 0.72);
    halo(c, 0, 0, r * 1.36, "152,217,255", 0.43, 0.028);
    c.rotate(t);
    for (let i = 0; i < 4; i++) {
      const d = i % 2 ? r * 0.53 : r;
      c.beginPath();
      c.moveTo(-0.082 * d, 0);
      c.quadraticCurveTo(0, -d * 0.13, 0, -d);
      c.quadraticCurveTo(0, -d * 0.12, d * 0.082, 0);
      c.fillStyle = "#fffddd";
      c.fill();
      c.rotate(PI / 2);
    }
    c.restore();
  }
  function jewel(c, t, cx, cy, scale, orientation, assemble, opening) {
    const mesh = [],
      stars = [],
      project = ([x, y, z]) => {
        const f = (1050 / (1050 - z)) * scale;
        return [cx + x * f, cy + y * f];
      };
    function face(arr, col, stroke, thickness = 0.62, order = 0) {
      let z = 0;
      for (const v of arr) z += v[2];
      mesh.push([z / arr.length + order, arr.map(project), col, stroke || col, thickness]);
    }
    function path(pts) {
      c.beginPath();
      c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.closePath();
    }
    const ring = orientation;
    const orbit = (theta, radius, z = 0) => [sin(theta) * radius, -cos(theta) * radius, z];
    const center = [0, -174 - opening * 194, 0];
    // A swept, elliptically profiled gold shank grows from the counterweight.
    const ringEnd = PI * (1 - phase(t, 0.75, 4.22)),
      radial = 15;
    if (ringEnd < PI - 0.001) {
      let prev;
      for (let j = 0; j <= 98; j++) {
        const angle = mix(ringEnd, T - ringEnd, j / 98),
          r = 144,
          edge = 13.2 + 3 * cos(angle);
        const u = orbit(angle, 1),
          v = [0, 0, 1],
          row = [];
        for (let s = 0; s < radial; s++) {
          const b = (T * s) / radial;
          row.push(ring(orbit(angle, r + cos(b) * 10, sin(b) * edge)));
        }
        if (j)
          for (let s = 0; s < radial; s++) {
            const b = (T * (s + 0.5)) / radial;
            const normal = norm(ring(add(mult(u, cos(b)), mult(v, 0.77 * sin(b)))));
            const next = (s + 1) % radial;
            if (normal[2] > -0.33)
              face(
                [prev[s], prev[next], row[next], row[s]],
                metal(normal, t * 0.61, row[s]),
                null,
                0.87,
              );
          }
        if (!j || j === 98) {
          face(row, "#f9d693");
          if (ringEnd > 0.06) stars.push([...project(ring(orbit(angle, r))), 62, 1]);
        }
        prev = row;
      }
    }
    // Pave diamonds travel along out-of-phase helices before meeting the shoulders.
    for (let j = 0; j < 22; j++) {
      const side = j % 2 ? 1 : -1,
        idx = floor(j / 2);
      const drop = 1 - phase(t, 2.4 + idx * 0.21, 6.14 + idx * 0.23),
        theta = side * (0.35 + idx * 0.091);
      const p = ring(
        orbit(theta + side * drop * 1.19, 156 + drop * 334, 99 * sin(j + drop * 3.7) * drop),
      );
      const radius = (7.4 - idx * 0.25) * (1 + 0.3 * drop);
      const local = rotate(0, t * 0.32 + j, theta);
      const points = Array.from({ length: 8 }, (_, i) =>
        add(p, ring(local(orbit((T * i) / 8, radius, 0)))),
      );
      const top = add(p, [0, 0, radius * 0.68]);
      for (let i = 0; i < 8; i++) {
        const col = [
          "#538397",
          "#fffeeb",
          "#a9cada",
          "#ffffff",
          "#457384",
          "#e1f9f9",
          "#d1dee4",
          "#fbe3b7",
        ][(i + j) % 8];
        face([points[i], points[(i + 1) % 8], top], col, null, 0.4);
      }
      const glitter = pow(max(0, cos(t * 3.1 - indexFor(j))), 19);
      if (glitter > 0.15 && p[2] > -100) stars.push([...project(top), 32 * glitter + 0.1, glitter]);
    }
    function indexFor(i) {
      return (i % 2 ? 3 : 0) + floor(i / 2) * 0.32;
    }
    // A six-prong tapered basket.
    const basket = phase(t, 3.54, 4.84);
    if (basket > 0)
      for (let k = 0; k < 6; k++) {
        const theta = (T * (k + 0.5)) / 6,
          leg = [];
        for (let j = 0; j < 2; j++) {
          const r = (j ? 60 : 22) * basket;
          const a = add([0, -133 - (j ? 48 : 0) * basket, 0], [r * sin(theta), 0, r * cos(theta)]);
          leg.push(
            Array.from({ length: 7 }, (_, n) =>
              ring(add(a, [4.2 * cos((T * n) / 7), 0, 4.2 * sin((T * n) / 7)])),
            ),
          );
        }
        for (let j = 0; j < 7; j++) {
          const i = (j + 1) % 7;
          const n = ring([cos((T * j) / 7), 0, sin((T * j) / 7)]);
          face([leg[0][j], leg[0][i], leg[1][i], leg[1][j]], metal(n, t, leg[1][i]), null, 0.7);
        }
        face(leg[1], "#ffe9b7");
      }
    const turn = rotate(-opening * 0.77, opening * 6.7, 0.12 * opening);
    const sz = 60 + opening * 42;
    for (const raw of cutStone) {
      const points = raw.map((v) => ring(add(center, mult(turn(v), sz))));
      const nn = norm(cross(sub(points[1], points[0]), sub(points[2], points[0]))),
        id = facetId.get(raw);
      const n = nn[2] < 0 ? mult(nn, -1) : nn;
      const reflection = reflect(norm([points[0][0] / 890, points[0][1] / 890, -1]), n);
      const sparkle =
        pow(max(0, dot(reflection, keyLight)), 12) + pow(max(0, dot(reflection, sideLight)), 17);
      const internal = sin(dot(reflection, backLight) * 15 + 5.2 * id);
      const l = 0.49 + 0.38 * internal + 0.29 * dot(n, keyLight) + sparkle * 0.63;
      const sp = sin(6.9 * id + dot(reflection, sideLight) * 8);
      const red = clamp(0.94 * l + 0.08 * sp),
        green = clamp(0.96 * l + 0.15 - 0.1 * sp),
        blue = clamp(1.01 * l + 0.23);
      const color = rgb(255 * red, 255 * green, 255 * blue);
      const mid = mult(points.reduce(add), 1 / points.length);
      // Multiple colored internal returns, each one stays registered to the stone.
      for (let i = 0; i < points.length; i++) {
        const v = points[i],
          w = points[(i + 1) % points.length];
        const L = 0.7 + 0.3 * sin(12 * dot(reflection, keyLight) + i * 1.73 + id);
        const secondary = rgb(223 * L * red + 13, 250 * L * green + 19, 255 * L * blue + 24);
        if (id % 9 === 8 || sz < 70) face([mid, v, w], i === 0 ? color : secondary, null, 0.47);
        else {
          const a = add(mult(mid, 0.35), mult(v, 0.65));
          face([mid, a, w], i === 0 ? color : secondary, null, 0.4);
          face(
            [a, v, w],
            rgb(255 * (0.75 + 0.43 * sp) * red, 238 * (0.8 + 0.32 * sp) * green, 255 * blue),
            null,
            0.44,
          );
        }
      }
      if ((id % 9 === 1 || id % 9 === 3) && sparkle > 0.68 && mid[2] > ring(center)[2])
        stars.push([...project(mid), 120 * sparkle, sparkle * 0.79]);
    }
    c.save();
    c.lineJoin = "round";
    mesh.sort((a, b) => a[0] - b[0]);
    for (const [, vertices, col, outline, th] of mesh) {
      path(vertices);
      c.fillStyle = col;
      c.fill();
      c.strokeStyle = outline;
      c.lineWidth = th;
      c.stroke();
    }
    const focus = ring(center);
    stars.push([...project(focus), 115, 0.84 * exp(-(((t - 6.23) / 0.31) ** 2))]);
    for (let i = 0; i < stars.length; i++) {
      const [x, y, r, a] = stars[i];
      flash(c, x, y, r, a, 0.19 * sin(t + i));
    }
    c.restore();
  }
  function atmosphere(c, t) {
    const g = c.createLinearGradient(0, 0, 0, 1280);
    g.addColorStop(0, "#050914");
    g.addColorStop(0.55, "#09212b");
    g.addColorStop(1, "#020712");
    c.fillStyle = g;
    c.fillRect(0, 0, 720, 1280);
    const x = 300 + 290 * sin(t * 0.33),
      y = 425 + 238 * cos(t * 0.25);
    halo(c, x, y, 614, "10,96,110", 0.56);
    halo(c, 666 - x / 3, 1000, 559, "47,75,137", 0.32, 0.7);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 35; i++) {
      let f = random(i),
        r = random(i + 51),
        start = sin(i * 6 + t * 0.23) * 320 + 400;
      let u = start + 320 * sin(t * 0.17 + f * 2.4);
      c.fillStyle = "rgba(112,205,255," + (0.001 + f * 0.003) + ")";
      c.beginPath();
      c.moveTo(start, -45);
      c.lineTo(start + f * 75, -45);
      c.lineTo(u + 50 + r * 250, 1300);
      c.lineTo(u - 81, 1300);
      c.fill();
    }
    for (let i = 0; i < 156; i++) {
      const s = random(i + 11),
        u = random(i * 5 + 88),
        a = 0.5 + 0.5 * sin(t * 0.76 + i);
      const x = 720 * u + 16 * sin(t * 0.54 + i),
        y = ((((random(i + 39) * 1420 - t * (4 + 10 * s)) % 1420) + 1420) % 1420) - 65;
      const size = 0.28 + s ** 4 * 1.65;
      c.beginPath();
      c.arc(x, y, size, 0, T);
      c.fillStyle = "rgba(243,230,192," + (0.16 + 0.49 * a) + ")";
      c.fill();
      if (i % 12 === 0) halo(c, x, y, 6 + s * 17, "240,214,169", 0.08 * a);
    }
    c.restore();
  }
  function draw(c, t, d) {
    c.save();
    atmosphere(c, t);
    const open = 1 - phase(t, 0, 6.2),
      drift = phase(t, 8.72, 10.66),
      after = phase(t, 13.36, 15.5),
      finale = phase(t, 18.45, 20.82);
    const ax =
      -1.19 +
      0.74 * (1 - open) -
      0.59 * drift +
      0.74 * after +
      0.22 * finale +
      0.12 * sin(t * 0.82);
    const ay = 0.57 * sin(t * 0.88 + 0.88) + 0.24 * drift - 0.32 * after;
    const az = -0.31 + 0.58 * sin(t * 0.48 - 0.83) - 0.52 * drift + 1.34 * after - 0.5 * finale;
    const pose = rotate(ax, ay, az);
    const size = 1.53 + 0.72 * open - 0.07 * drift + 0.054 * after + 0.13 * finale;
    let centerY = 868 - 433 * drift + 261 * after + 17 * finale + 13 * sin(t * 0.79);
    const p = pose([0, -174 - open * 194, 0]),
      persp = (1050 / (1050 - p[2])) * size;
    const track = 1 - phase(t, 2.84, 6.15);
    let centerX = 360 + 24 * cos(t * 0.71);
    centerX = mix(centerX, 360 - p[0] * persp, track);
    centerY = mix(centerY, 630 - p[1] * persp, track);
    halo(c, centerX + p[0] * persp, centerY + p[1] * persp, 224, "125,240,254", 0.17);
    halo(c, 360, 1100 + 48 * cos(t), 453, "12,19,31", 0.71, 0.29);
    jewel(c, t, centerX, centerY, size, pose, 1 - open, open);
    // A traveling glint catches the opposite lip as the ring rolls.
    if (t > 5.8) {
      const theta = t * 0.77;
      const [xx, yy, zz] = pose(orbitContact(theta));
      const sh = (1050 / (1050 - zz)) * size;
      flash(
        c,
        centerX + xx * sh,
        centerY + yy * sh,
        76,
        0.9 * Math.pow(Math.max(0, cos(2.4 * t + 0.3)), 8),
        t * 0.44,
      );
    }
    function orbitContact(theta) {
      return [144 * sin(theta), 144 * cos(theta), 11];
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    const champagne = c.createLinearGradient(70, 0, 636, 0);
    ["#d09b63", "#fff0bd", "#e7bd82", "#fff1d4", "#dfac67"].forEach((v, i) =>
      champagne.addColorStop(i * 0.25, v),
    );
    function type(s, y, font, size, gap = 0, col = "#f9f6e9", w = 620) {
      c.save();
      c.fillStyle = col;
      c.font = size + 'px "' + font + '"';
      c.letterSpacing = gap + "px";
      c.shadowColor = "#02141d";
      c.shadowBlur = 14;
      c.fillText(s, 360 + gap / 2, y, w);
      c.restore();
    }
    function panel(a, b, fn) {
      const q = phase(t, a, a + 0.83),
        r = phase(t, b - 0.66, b);
      if (q <= r) return;
      c.save();
      c.globalAlpha = q - r;
      c.translate(0, 24 * (1 - q) - r * 17);
      fn();
      c.restore();
    }
    function charm(y, r) {
      c.save();
      c.translate(360, y);
      c.beginPath();
      c.moveTo(-118 * r, 0);
      c.lineTo(-19, 0);
      c.moveTo(19, 0);
      c.lineTo(118 * r, 0);
      c.moveTo(0, -10);
      c.lineTo(6, 0);
      c.lineTo(0, 10);
      c.lineTo(-6, 0);
      c.closePath();
      c.strokeStyle = "#e7c287";
      c.lineWidth = 1.2;
      c.stroke();
      c.restore();
    }
    panel(-0.94, 4.2, () => {
      type(d.welcome.toUpperCase(), 105, "Arial", 17, 7, champagne);
      type("Our " + d.occasion, 206, "FilmItalic", 81, 0, "#fff2d8");
    });
    panel(4.3, 9.24, () => {
      type("THE " + d.occasion.toUpperCase() + " OF", 103, "Arial", 18, 5.5, champagne);
      type(d.first, 207, "FilmCinzel", 95, 1, "#fff7e9");
      type("&", 306, "FilmItalic", 62, 0, champagne);
      type(d.second, 390, "FilmCinzel", 91, 1, "#fff7e9");
    });
    panel(9.58, 14.32, () => {
      charm(813, phase(t, 9.58, 10.8));
      type("SAVE THE DATE", 873, "Arial", 18, 6.3, champagne);
      type(d.date, 977, "FilmSerif", 81, 0, "#fff8e9", 632);
      type(d.time, 1088, "FilmItalic", 62, 0, champagne);
    });
    panel(14.89, 19.65, () => {
      type("JOIN US AT", 120, "Arial", 19, 6.6, champagne);
      type(d.venue, 216, "FilmSerif", 88, 0, "#fff8e9");
      type(d.city, 315, "FilmItalic", 60, 0, champagne);
      type(d.date + "    ·    " + d.time, 1104, "FilmSerif", 42, 0, "#f7e4c2");
    });
    panel(20.56, 25, () => {
      c.save();
      c.translate(centerX - 360, centerY - 680);
      c.rotate(0.04 * cos(t * 0.74));
      const a = Array.from(d.first.trim())[0] || "",
        b = Array.from(d.second.trim())[0] || "";
      c.translate(-41, -16);
      type(a, 680, "FilmCinzel", 100, -2, champagne, 123);
      c.translate(90, 28);
      type(b, 680, "FilmCinzel", 100, -2, champagne, 123);
      c.restore();
    });
    panel(19.41, 25, () => {
      type("With love", 164, "FilmItalic", 82, 0, champagne);
      type(d.first + " & " + d.second, 1065, "FilmSerif", 78, 0);
      type(d.closing.toUpperCase(), 1154, "Arial", 16, 4.5, champagne);
    });
    c.restore();
  }
  return draw;
}

// Fold — two hinged paper cranes. Small changes in the neck, wing dihedral,
// bank and heading carry the entire gesture. All geometry is rebuilt in 3D.
export default function createScene({ Path2D, createCanvas }) {
  const { sin, cos, min, max, PI, abs, sqrt } = Math,
    tau = PI * 2;
  const sat = (x) => min(1, max(0, x)),
    ramp = (t, a, b) => {
      let u = sat((t - a) / (b - a));
      return u * u * (3 - 2 * u);
    };
  const lerp = (a, b, u) => a + (b - a) * u,
    mod = (x) => x - Math.floor(x);
  const ink = "#1c302e",
    cinnabar = "#af2c1e",
    bronze = "#8c491b";
  let seed = 726;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = Array.from({ length: 159 }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
  const folds = [
    ["#fb6748", "#da3627", "#b21e19", "#701d24", "#ff9472", "#f44023", "#ffd393"],
    ["#fffcdf", "#fce4b1", "#d3a455", "#8b522b", "#fffef9", "#f2ce85", "#fff7e2"],
  ];
  let grain;
  function crease(c) {
    if (!grain) {
      const b = createCanvas();
      b.width = b.height = 100;
      const p = b.getContext("2d");
      for (let i = 0; i < 4900; i++) {
        p.fillStyle = i % 2 ? "#431c1718" : "#fffde42d";
        p.fillRect(100 * rnd(), 100 * rnd(), 0.4 + rnd() * 1.2, 0.4 + rnd());
      }
      grain = c.createPattern(b, "repeat");
    }
    return grain;
  }
  function grad(c, x, y, X, Y, ...p) {
    const g = c.createLinearGradient(x, y, X, Y);
    p.forEach((a, i) => g.addColorStop(i / (p.length - 1), a));
    return g;
  }
  function disc(c, x, y, r, k) {
    c.fillStyle = k;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function crane(c, ox, oy, scale, yaw, roll, pitch, beat, open, mate, nod = 0) {
    const colors = folds[mate ? 1 : 0],
      polys = [];
    const toScreen = ([x, y, z]) => {
      const a = x * cos(yaw) - z * sin(yaw),
        b = z * cos(yaw) + x * sin(yaw);
      const u = y * cos(pitch) - b * sin(pitch),
        v = b * cos(pitch) + y * sin(pitch);
      const f = 640 / (640 - v);
      return [(a * cos(roll) - u * sin(roll)) * f, (u * cos(roll) + a * sin(roll)) * f, v];
    };
    const poly = (vs, lo, hi, shift = 0, gilt = 0) => {
      const p = vs.map(toScreen);
      polys.push([p, p.reduce((d, s) => d + s[2], 0) / p.length + shift, lo, hi, gilt]);
    };
    const neck = lerp(0.55, 1.098, open) - nod * 0.41,
      tail = lerp(0.4, 0.69, open) + 0.06 * sin(beat);
    const tip = (x, y, d, a) => [x + d * cos(a), y - d * sin(a), 0];
    const crown = tip(26, -2, 116, neck),
      nape = [crown[0] - 16, crown[1] + 6, 0];
    const beak = tip(crown[0], crown[1], 47, -0.68 - 0.65 * nod);
    const end = tip(-27, -4, -125, -tail);
    const base = [0, 24, 0],
      spine = [-2, -39, 0],
      breast = [43, -7, 0],
      back = [-48, -9, 0];
    for (let side of [-1, 1]) {
      const root = [-6, -8, side * 23],
        shoulder = [30, -10, side * 11],
        hip = [-34, -12, side * 14];
      poly([hip, end, back], 2, 4);
      poly([end, back, [-18, -8, side * 8]], 5, 2);
      poly([back, root, spine], 2, 4);
      poly([root, breast, spine], 1, 2);
      poly([hip, shoulder, base], 3, 2);
      poly([hip, back, base], 2, 0);
      poly([breast, shoulder, base], 1, 3);
      poly([shoulder, breast, crown, nape], 0, 2, 0, 1);
      poly([nape, [crown[0] + 1, crown[1] + 13, side * 3], shoulder], 2, 4);
      const knuckle = [crown[0], crown[1] + 11, side * 3];
      poly([crown, knuckle, beak], 4, 1);
      poly([knuckle, nape, beak], 2, 3);
      // A double hinge with an inertial delay along the outer wing.
      const a = lerp(1.28, 0.56 + 0.78 * cos(beat), open),
        b = a + 0.28 * sin(beat - 0.7);
      const rib = [-21, -9 - 75 * sin(a), side * (21 + 75 * cos(a))];
      const outer = [-55 - 11 * cos(beat), rib[1] - 85 * sin(b), rib[2] + side * 85 * cos(b)];
      const crest = [-2, rib[1] + 5, rib[2] - side * 8],
        trailing = [-55, rib[1] + 8, rib[2] - side * 10];

      const depth = side * 6;
      poly([hip, trailing, rib], 3, 0, depth);
      poly([trailing, outer, rib], 2, 4, depth, 1);
      poly([rib, outer, crest], 0, 4, depth);
      poly([rib, crest, shoulder], 1, 2, depth, 1);
      poly([hip, root, rib], 2, 0, depth);
      poly([root, shoulder, rib], 5, 1, depth);
    }
    c.save();
    c.translate(ox, oy);
    c.scale(scale, abs(scale));
    c.lineJoin = "round";
    polys.sort((a, b) => a[1] - b[1]);
    const pat = crease(c);
    for (const [points, , lo, hi, gilt] of polys) {
      const a = points[0],
        b = points[2],
        path = new Path2D();
      path.moveTo(a[0], a[1]);
      for (let i = 1; i < points.length; i++) path.lineTo(points[i][0], points[i][1]);
      path.closePath();
      c.fillStyle = grad(c, a[0], a[1], b[0], b[1], colors[lo], colors[hi]);
      c.fill(path);
      c.fillStyle = pat;
      c.fill(path);
      c.lineWidth = 0.56;
      c.strokeStyle = mate ? "#82502478" : "#78121060";
      c.stroke(path);
      if (gilt) {
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.lineTo(points[1][0], points[1][1]);
        c.strokeStyle = grad(
          c,
          a[0],
          a[1],
          points[1][0],
          points[1][1],
          "#af6428",
          "#ffe699",
          "#b97932",
        );
        c.lineWidth = 1.75;
        c.stroke();
      }
    }
    c.restore();
  }
  function type(c, text, x, y, font, size, width, fill, space = 0) {
    c.save();
    c.translate(x, y);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = fill;
    c.font = size + 'px "' + font + '"';
    c.letterSpacing = space + "px";
    c.fillText(text, 0, 0, width);
    c.restore();
  }
  function wax(c, x, y, initial) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.066);
    c.strokeStyle = cinnabar;
    c.lineWidth = 2.5;
    c.strokeRect(-29, -29, 58, 58);
    c.fillStyle = cinnabar;
    c.fillRect(-25, -25, 50, 50);
    type(c, initial.toUpperCase(), 1, 3, "FilmCinzel", 26, 42, "#ffe7b0");
    c.restore();
  }
  function flight(t, keys) {
    const i = keys.findIndex((k) => t <= k[0]);
    if (i < 1) return keys[i < 0 ? keys.length - 1 : i].slice(1);
    return keys[i]
      .slice(1)
      .map((v, j) => lerp(keys[i - 1][j + 1], v, ramp(t, keys[i - 1][0], keys[i][0])));
  }
  function draw(c, t, d, assets) {
    c.drawImage(assets["fold-washi.webp"], 0, 0, 720, 1280);
    c.fillStyle = "rgba(255,254,247,.21)";
    c.fillRect(0, 0, 720, 1280);
    const cue = (a, b) => ramp(t, a, b);
    const scene = (a, b, fn) => {
      const u = cue(a, a + 0.63),
        v = cue(b - 0.57, b);
      if (u - v < 0.001) return;
      c.save();
      c.globalAlpha *= u - v;
      c.translate(0, (1 - u) * 24 - v * 16);
      fn(u);
      c.restore();
    };
    // Vermilion disc and fine hand-drawn gilt rings travel down the paper.
    const [sy, sr] = flight(t, [
      [0, 503, 188],
      [4.7, 301, 104],
      [8.95, 298, 104],
      [11.2, 683, 144],
      [14.2, 706, 144],
      [15.65, 318, 115],
      [18.9, 331, 115],
      [20.3, 735, 142],
      [24, 763, 144],
    ]);
    c.save();
    c.translate(360, sy);
    c.globalCompositeOperation = "multiply";
    disc(c, 0, 0, sr, grad(c, 0, -sr, 0, sr, "#e04c24", "#f79b59", "#ffdf8f"));
    disc(c, 0, 0, sr, crease(c));
    c.strokeStyle = "#ffd89186";
    c.lineWidth = 0.7;
    for (let i = 0; i < 20; i++) {
      const h = sr * (0.25 + (0.67 * i) / 20),
        w = sqrt(sr * sr - h * h),
        off = sin(t + i * 9) * 0.25;
      c.beginPath();
      c.moveTo(-w, h);
      c.lineTo(w * off, h);
      c.moveTo(w * (off + 0.24), h);
      c.lineTo(w, h);
      c.stroke();
    }
    c.restore();
    c.save();
    c.strokeStyle = grad(
      c,
      170,
      sy - 200,
      520,
      sy + 160,
      "#895304",
      "#cca454",
      "#fffdf1",
      "#c79531",
      "#a67732",
    );
    for (let i = 0; i < 3; i++) {
      c.lineWidth = i === 1 ? 2 : 1.1;
      const start = t * 0.28 + 2.1 * i;
      c.beginPath();
      c.arc(360, sy, sr + 13 + i * 6, start, start + tau * (0.32 + i * 0.09));
      c.stroke();
    }
    c.restore();
    // Thin gilded cloud bands echo traditional kasumi patterns.
    for (let i = 0; i < 11; i++) {
      c.save();
      const fromLeft = i % 2;
      c.translate(fromLeft ? 0 : 720, sy + (i - 5) * 19);
      c.scale(fromLeft ? 1 : -1, 1);
      const len = 92 + 85 * sin(1 + i * 0.44 + t * 0.62) + (i % 3) * 27;
      c.fillStyle = "#ab6a202b";
      c.beginPath();
      c.roundRect(-6, 0, len, 3 + (i % 3) * 2, 6);
      c.fill();
      c.fillStyle = "#ba7c3188";
      c.fillRect(len - 54, 1, 71, 1.7);
      c.restore();
    }
    // Narrow highlights skim the lake. A second, fainter flight crosses the mist.
    for (let i = 0; i < 72; i++) {
      const [x, y, r, q] = dust[i],
        w = 480 - y * 260;
      c.fillStyle = "rgba(255,236,156," + (0.19 + 0.18 * cos(i * 7 + t * 2)) + ")";
      c.fillRect(mod(x + 0.025 * t) * w, 1123 + 133 * y, 8 + 42 * r, 0.7 + 0.8 * q);
    }
    for (let j = 0; j < 11; j++) {
      const [x, y, z] = dust[j],
        xx = mod(x + t * 0.041) * 911 - 96,
        yy = 883 + 67 * y + 5 * sin(3 * t + x * 6) + 35 * cos(xx * 0.006);
      c.save();
      c.translate(xx, yy);
      c.scale(0.36 + z * 0.76, 0.4 + z * 0.8);
      c.strokeStyle = "#372e23ac";
      c.lineWidth = 1.2;
      c.beginPath();
      const a = 7 * sin(4.8 * t + j * 0.7);
      c.moveTo(-10, -a);
      c.quadraticCurveTo(-5, -a - 3, 0, 1);
      c.quadraticCurveTo(3, -a - 3, 10, -a);
      c.stroke();
      c.restore();
    }
    c.save();
    for (let i = 0; i < 45; i++) {
      const [x, y, z, k, r] = dust[i + 12],
        p = mod(y + t * (0.071 + z * 0.052)),
        xx = -95 + x * 317 + 518 * p + 58 * sin(t * 1.2 + 7 * k),
        yy = -51 + p * 1350;
      c.save();
      c.translate(xx, yy);
      c.rotate(t * (1.3 + k) + x * 6);
      const s = 0.31 + 0.85 * z;
      c.scale(s, s * (0.2 + 0.8 * abs(cos(t + 8 * k))));
      c.globalAlpha = (0.4 + 0.55 * z) * (xx > 100 && xx < 620 && yy > 342 && yy < 862 ? 0.37 : 1);
      c.beginPath();
      c.moveTo(-9, 0);
      c.bezierCurveTo(-1, -8, 10, -8, 10, -1);
      c.bezierCurveTo(7, 6, 0, 5, -9, 0);
      c.fillStyle = grad(
        c,
        -9,
        0,
        8,
        4,
        r > 0.45 ? "#fe8065" : "#fff0ab",
        r > 0.45 ? "#bb2817" : "#bd7929",
      );
      c.fill();
      c.restore();
    }
    c.restore();
    const first = flight(t, [
      [0, 351, 573, 1.8, 0.26],
      [2.55, 356, 560, 1.89, 0.43],
      [4.92, 218, 334, 1.17, 0.45],
      [8, 222, 347, 1.14, 0.33],
      [9.65, 347, 570, 1.47, -0.1],
      [11.5, 550, 730, 0.79, -0.44],
      [13.4, 641, 668, 0.51, -0.24],
      [15.1, 811, 345, 0.53, 0.42],
    ]);
    const second = flight(t, [
      [2.4, 984, 411, 1.11, 0.42],
      [5.1, 511, 357, 1.23, 0.33],
      [8.2, 500, 343, 1.17, 0.48],
      [10.6, 218, 710, 0.84, 0.32],
      [13.5, 83, 730, 0.69, 0.46],
      [15.1, -103, 542, 0.53, 0.35],
    ]);
    for (let i = 0; i < 2; i++) {
      const mate = i === 1,
        open = cue(0.12, 2.44),
        fam = cue(4, 5.65) - cue(8, 9);
      let [x, y, s, yaw] = mate ? second : first;
      if (t >= 15.1)
        [x, y, s, yaw] = mate
          ? flight(t, [
              [15.1, 829, 340, 0.51, 0.46],
              [16.88, 450, 321, 0.77, 0.31],
              [18.78, 472, 337, 0.91, 0.47],
              [20.61, 531, 802, 1.28, 0.36],
              [24, 524, 808, 1.29, 0.25],
            ])
          : flight(t, [
              [15.1, -111, 416, 0.61, 0.11],
              [16.9, 257, 350, 0.88, 0.36],
              [18.6, 249, 339, 0.82, 0.22],
              [20.72, 218, 786, 1.2, 0.39],
              [24, 197, 806, 1.25, 0.39],
            ]);
      if (x < -160 || x > 880) continue;
      const beat = t * 3.3 + i * 1.1,
        settle = cue(21, 22.8) + fam * 0.62;
      const bow = 0.2 + 0.7 * (cue(6.6, 7.4) - cue(7.6, 8.7)) + 0.78 * cue(21.63, 23.2);
      crane(
        c,
        x + sin(t * 2 + i) * 8,
        y - 15 * sin(beat) * (0.9 - 0.71 * settle),
        s * (mate ? -1 : 1),
        yaw + 0.086 * cos(t * 1.45 + i),
        0.064 * cos(beat * 0.56) + 0.09 * bow,
        0.38 + 0.09 * cos(t * 0.83),
        beat - 1.4,
        open * (1 - 0.34 * settle),
        mate,
        bow,
      );
    }
    const label = (txt, y) => type(c, txt.toUpperCase(), 360, y, "Arial", 21, 600, bronze, 5.25);
    const main = (txt, y, sz = 87) => type(c, txt, 360, y, "FilmSerif", sz, 600, ink, -2);
    const italic = (txt, y, sz = 46) => type(c, txt, 360, y, "FilmItalic", sz, 612, ink, 0.25);
    const pair = d.first + " & " + d.second;
    scene(-0.88, 4.2, () => {
      label("You are invited", 736);
      italic(d.welcome, 800, 67);
    });
    scene(4.21, 8.67, () => {
      label("The " + d.occasion + " of", 504);
      main(d.first, 610, 123);
      type(c, "&", 360, 695, "FilmItalic", 58, 70, cinnabar);
      main(d.second, 785, 123);
    });
    scene(10.47, 14.68, () => {
      label("Save the date", 259);
      main(d.date, 361, 86);
      italic(d.time, 448, 57);
    });
    scene(15.55, 19.24, () => {
      label("Meet us at", 500);
      main(d.venue, 590, 83);
      italic(d.city, 680, 59);
      wax(c, 360, 778, (d.first[0] || "") + (d.second[0] || ""));
    });
    scene(19.94, 25, () => {
      label(d.occasion + " invitation", 248);
      italic(d.closing, 329, 56);
      main(pair, 428, 92);
      type(c, d.date + "   ·   " + d.time, 360, 517, "FilmSerif", 39, 606, ink, 0.4);
    });
  }
  return draw;
}

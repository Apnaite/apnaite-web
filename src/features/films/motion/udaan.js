// Udaan. A sunrise ascent over Jaipur.
// Each balloon is built from individual silk gores. A single drifting meridian
// positions the gilt embroidery, ropes, pendants and scalloped border together.
export default function createScene({ Path2D }) {
  const { sin, cos, PI, floor, max, min, sqrt } = Math,
    T = 2 * PI;
  const sat = (x) => min(1, max(0, x)),
    ramp = (a, b, x) => ((x = sat((x - a) / (b - a))), x * x * (3 - 2 * x));
  const rand = (i) => {
    const x = sin(i * 781.623 + 39.57) * 2469.825;
    return x - floor(x);
  };
  const palms = [
    ["#751325", "#b91f31", "#f54736", "#ff9169"],
    ["#092f3e", "#004d65", "#16868f", "#8cc3b7"],
    ["#a9471f", "#de6523", "#ff9a37", "#ffd477"],
    ["#862440", "#bb2956", "#eb6687", "#ffb397"],
  ];
  const gold = "#f9cb6e",
    pale = "#fff2c9",
    ink = "#531b13",
    dark = "#301e2a";
  let c;
  function line(x, y, u, v, w, col) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function path(pts, color, stroke, w = 0.6) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i];
      if (a.length === 2) c.lineTo(...a);
      else if (a.length === 4) c.quadraticCurveTo(...a);
      else c.bezierCurveTo(...a);
    }
    if (color) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function disk(x, y, r, col, h = r) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, T);
    c.fill();
  }
  function grad(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function haze(x, y, r, col, alpha = 1) {
    c.save();
    c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + "00");
    disk(x, y, r, g);
    c.restore();
  }
  function type(v, y, font, size, col, maxW = 600, spacing = 0, x = 360) {
    c.save();
    c.font = size + 'px "' + font + '"';
    c.fillStyle = col;
    c.letterSpacing = spacing + "px";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(v, x + spacing / 2, y, maxW);
    c.restore();
  }

  // Use one closed path for the eight petals of each embroidered rosette.
  const rosette = new Path2D();
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    const x = sin(a),
      y = -cos(a);
    rosette.moveTo(0, 0);
    rosette.quadraticCurveTo(0.68 * x + 0.44 * y, 0.68 * y - 0.44 * x, x, y);
    rosette.quadraticCurveTo(0.68 * x - 0.44 * y, 0.68 * y + 0.44 * x, 0, 0);
    rosette.closePath();
  }
  function flower(x, y, r, f, color) {
    c.save();
    c.translate(x, y);
    c.scale(f * r, r);
    c.fillStyle = color;
    c.fill(rosette);
    disk(0, 0, 0.26, pale);
    c.restore();
  }
  function balloon(t, X, Y, S, id, seed, mark = "") {
    if (X + 200 * S < 0 || X - 200 * S > 720 || Y + 225 * S < 0 || Y - 230 * S > 1280) return;
    if (S <= 0.01 || X + 171 * S < 0 || X - 171 * S > 720 || Y - 177 * S > 1280 || Y + 309 * S < 0)
      return;
    const low = S < 0.29,
      detailed = S > 0.48,
      swing = 0.054 * sin(t * 1.45 + seed),
      twist = 0.29 * sin(t * 0.81 + seed) + 0.19 * cos(t * 0.47);
    c.save();
    c.translate(X, Y);
    c.scale(S, S);
    c.rotate(0.042 * sin(t * 0.69 + seed));
    const colors = palms[id],
      flame = sin(T * t * 0.82 + seed),
      aura = ramp(0.14, 0.89, flame);
    // The basket swings from its own suspension point.
    c.save();
    c.translate(0, 101);
    c.rotate(swing);
    if (low) {
      for (const side of [-1, 1]) line(46 * side, 12, 23 * side, 143, 2.3, ink);
    } else {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++)
          line((24 + j * 8) * side, 10, side * (22 + j * 2), 143, 1.2, ink);
        line(17 * side, 50, 21 * side, 147, 1, gold);
      }
      path(
        [
          [-27, 136],
          [-23, 114],
          [22, 114],
          [27, 136],
        ],
        colors[0],
        ink,
        1,
      );
    }
    path(
      [
        [-33, 133],
        [33, 133],
        [25, 177],
        [0, 183, -25, 177],
      ],
      grad(-33, 0, 33, 0, "#543022", "#ba6931", "#f6ae42", "#b8552a"),
      ink,
      1.4,
    );
    if (!low) {
      for (let j = 0; j < 8; j++) line(-26 + j * 7.5, 138, -20 + j * 5.6, 178, 2.1, "#6c351b");
      for (let j = 0; j < 5; j++)
        line(-30 + j * 1.1, 140 + j * 8, 30 - j * 1.1, 140 + j * 8, 1.2, gold);
      path(
        [
          [-32, 136],
          [0, 154, 32, 136],
        ],
        null,
        pale,
        2.1,
      );
      flower(0, 151, 11, 1, colors[1]);
    }
    path(
      [
        [-12, 109],
        [0, 90 + 4 * flame, 0, 53 - 28 * aura],
        [10, 92, 12, 109],
      ],
      "#ffc43f",
    );
    if (!low) {
      path(
        [
          [-7, 108],
          [2, 78 + 7 * flame],
          [6, 108],
        ],
        "#fff9b7",
      );
    }
    haze(0, 85, 55, "#ffb900", 0.42 + 0.55 * aura);
    c.restore();
    // Radius sampled along the azimuth of a tapered silk envelope.
    const size = (h) => 142 * sqrt(max(0, sin(h * PI))) * (1.14 - 0.48 * h) + 20 * h ** 4;
    const pt = (u, h) => {
      const bulge = size(h);
      return [sin(u) * bulge, -158 + 327 * h + cos(u) * 21 * sin(PI * h) * (h - 0.12)];
    };

    let left = -PI / 2,
      delta = PI / 8,
      first = floor((left - twist) / delta);
    for (let i = first; i < first + 9; i++) {
      let a = max(left, i * delta + twist),
        b = min(-left, (i + 1) * delta + twist);
      if (a >= b) continue;
      const u = (a + b) / 2,
        l = pt(a, 0.44)[0],
        r = pt(b, 0.44)[0];
      function strip(h1, h2, color, edge = null, weight = 1, steps = 1) {
        const v = [];
        for (let j = 0; j <= steps; j++) v.push(pt(a, h1 + ((h2 - h1) * j) / steps));
        v.push([...pt(u, h2), ...pt(b, h2)]);
        for (let j = steps - 1; j >= 0; j--) v.push(pt(b, h1 + ((h2 - h1) * j) / steps));
        v.push([...pt(u, h1), ...pt(a, h1)]);
        path(v, color, edge, weight);
      }
      const paleLane = i % 2 === 0;
      const tones = paleLane
        ? ["#ba662d", "#ffcc74", "#fff2c6", "#ffda86", "#d67937"]
        : [colors[0], colors[1], colors[2], colors[3], colors[1]];
      strip(0.001, 0.999, grad(l, 0, r, 0, ...tones), colors[0], 1.23, low ? 8 : 19);
      if (!low) strip(0.18, 0.204, gold, ink, 0.77);
      strip(
        0.29,
        0.71,
        grad(l, 0, r, 0, colors[0], colors[1], colors[2], colors[1], colors[0]),
        gold,
        1.2,
        low ? 4 : 8,
      );
      if (!low) strip(0.695, 0.73, gold, ink, 0.6, 3);
      if (!low) strip(0.867, 0.97, colors[1], gold, 0.9, 3);
      if (r - l > 5) {
        const z = pt(u, 0.51);
        const f = (r - l) / 53;
        path([pt(a, 0.32), [...pt(u, 0.49), ...pt(b, 0.32)]], null, gold, 2.2);
        path([pt(a, 0.64), [...pt(u, 0.743), ...pt(b, 0.64)]], null, pale, 1.9);
        if (detailed) {
          flower(z[0], z[1], 17, f, gold);
          for (let j of [0.25, 0.42, 0.613, 0.78])
            flower(...pt(u, j), 6.3, f, j === 0.25 ? colors[0] : gold);
          for (let j = 0; j < 5; j++) disk(...pt(a + ((b - a) * j) / 5, 0.69), 1.4, pale);
          for (let j = 0; j < 4; j++) disk(...pt(u, 0.94 + j * 0.015), 1.22, gold);
        }
        if (low) continue;
        path(
          [pt(a, 0.126), [...pt(a, 0.37), ...pt(a, 0.612), ...pt(a, 0.71)]],
          null,
          "#ffd382ab",
          0.93,
        );
      }
    }
    if (low) {
      // At the far distance each filigree band spans one or two pixels.
      for (const [height, width] of [
        [0.192, 7],
        [0.712, 10],
        [0.92, 28],
      ]) {
        const [x, y] = pt(PI / 2, height);
        const mid = pt(0, height)[1];
        path(
          [
            [-x, y],
            [0, 2 * mid - y, x, y],
          ],
          null,
          height > 0.9 ? colors[1] : gold,
          width,
        );
      }
    }
    // Warm rim light and cool side shadow on the rounded volume.
    c.save();
    c.beginPath();
    for (let s of [1, -1])
      for (let j = 0; j <= 33; j++) c.lineTo(...pt((s * PI) / 2, s === 1 ? j / 33 : 1 - j / 33));
    c.closePath();
    c.clip();
    c.fillStyle = grad(
      -144,
      0,
      142,
      0,
      "#482133b0",
      "#3a19235e",
      "#33171b04",
      "#ffcd6a35",
      "#ffeda693",
    );
    c.fillRect(-150, -161, 305, 355);
    haze(0, 160, 91, "#ffe079", 0.12 + 0.5 * aura);
    c.restore();
    disk(0, -157, 18, "#783221", 4);
    disk(0, -159, 15, gold, 2);
    if (mark) {
      const [x, y] = pt(twist * 0.72, 0.485);
      c.save();
      c.translate(x, y);
      disk(0, 0, 64, colors[0], 68);
      disk(0, 0, 61, gold, 65);
      disk(0, 0, 58, colors[1], 62);
      for (let j = 0; j < 28; j++) disk(53 * sin((j * T) / 28), 56 * cos((j * T) / 28), 1.07, pale);
      type(mark, 5, "FilmScript", 61, pale, 92, 0, 0);
      c.restore();
    }
    if (!low) {
      for (let j = -2; j <= 2; j++) {
        const p = pt(j * 0.61 + 0.08, 0.707);
        const fx = p[0] + 6 * sin(t * 2 + j * 5 + seed),
          fy = p[1] + 13;
        line(...p, fx, fy, 0.9, ink);
        disk(fx, fy, 2.8, gold);
        path(
          [
            [fx, fy],
            [fx + 4, fy + 10],
            [fx - 4, fy + 10],
          ],
          "#b82417",
          gold,
          0.73,
        );
      }
    }
    // Small cloth pennant follows the wind with progressive phase lag.
    line(0, -157, 0, -180, 1.3, ink);
    const v = [];
    for (let i = 0; i <= 12; i++)
      v.push([i * 4, -179 + sin(i * 0.66 - t * 4 + seed) * 3 + i * 0.21]);
    for (let i = 12; i >= 0; i--)
      v.push([i * 4, -166 + sin(i * 0.66 - t * 4 + seed) * 3 - i * 0.68]);
    path(v, colors[2], gold, 0.82);
    c.restore();
  }
  function cloud(x, y, s, a) {
    if (x + s * 230 < 0 || x - s * 230 > 720 || y - s * 149 > 1280 || !c.globalAlpha) return;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.globalAlpha *= a;
    const col = grad(0, -72, 0, 19, "#fffee7", "#fff3da", "#ffdcba");
    const p = [
      [-225, 12],
      [-192, 17, -164, -11, -130, -4],
      [-88, -7, -110, -48, -45, -32],
      [22, -147, 62, -4, 103, -14],
      [156, -19, 134, 9, 226, 13],
      [12, 37, -225, 12],
    ];
    path(p, col, "#fff2d4", 1.1);
    path(
      [
        [-87, -7],
        [-49, -35, -23, -6, -4, -22],
        [47, -45, 40, -2, 89, -8],
      ],
      null,
      "#e79d6e5e",
      2.1,
    );
    disk(-32, 32, 117, "#ffedcc", 2.6);
    disk(-104, 41, 48, "#ffeec9", 1.7);
    c.restore();
  }
  function draw(ctx, t, d, A) {
    c = ctx;
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    const rise = ramp(6.55, 13.3, t),
      appear = ramp(16.1, 23.6, t),
      H = 1015 + 485 * rise - 428 * appear + 14 * sin(t * 0.61);
    const sky = grad(0, 0, 0, 1250, "#5b9fba", "#ffdda5", "#fdb376", "#cb6b48");
    c.fillStyle = sky;
    c.fillRect(0, 0, 720, 1280);
    c.globalAlpha = 0.89 * rise;
    c.fillStyle = grad(0, 0, 0, 1280, "#387faf", "#b3dce2", "#fff0c9", "#ece2c7");
    c.fillRect(0, 0, 720, 1280);
    c.globalAlpha = 1;
    let sunX = 535 - 12 * t,
      sunY = H - 257 - 16 * t;
    haze(sunX, sunY, 383, "#fff3b6", 0.94);
    disk(sunX, sunY, 108, "#fff9d5");
    for (let r of [115, 128, 155]) {
      c.beginPath();
      c.arc(sunX, sunY, r, 0, T);
      c.strokeStyle = "#fffadf7a";
      c.lineWidth = 1.28;
      c.stroke();
    }
    for (let j = 0; j < 13; j++)
      cloud(
        ((rand(13 + j) * 1290 + 29 * t) % 1290) - 275,
        58 + rand(87 + j) * 805 + 143 * rise,
        0.36 + rand(32 + j) * 0.66,
        0.23 + rand(j) * 0.45,
      );
    // Dunes pass by at successively different speeds. Saffron mist separates the ridges.
    const dune = (j, top, col) => {
      const p = [[-4, 1352]];
      for (let x = -5; x < 744; x += 13) {
        const f = x + (j + 1) * 17 * t;
        p.push([
          x,
          top + 36 * sin(0.007 * f + j) + 44 * sin(0.00373 * f + j * 8) + 9 * sin(0.013 * f),
        ]);
      }
      p.push([750, 1360]);
      path(p, col, "#ffe7a26b", 1.8);
    };
    dune(0, H - 121, "#d0997f88");
    dune(1, H - 78, "#ac695674");
    for (let j = 0; j < 12; j++) {
      const x = ((152 * j + t * 22) % 886) - 65,
        y = H - 205 - rand(j * 7) * 211 + 53 * sin(t * 0.28 + j);
      balloon(t, x, y, 0.068 + rand(j) * 0.224, j % 4, j);
    }
    // The skyline is a fixed world-size painted backdrop, behind independent moving dunes.
    c.save();
    c.globalAlpha = 0.86;
    const image = A["udaan-fort.webp"];
    c.drawImage(image, -35 - 8 * t, H - 398, 1194, 398);
    c.restore();
    dune(2, H - 8, grad(0, H - 70, 0, H + 90, "#ffcf78", "#e78444"));
    dune(3, H + 92, grad(0, H - 10, 0, H + 189, "#f9bf69", "#b45732"));
    dune(4, H + 138, grad(0, H + 62, 0, H + 350, "#ffc875", "#903d33"));
    for (let i = 0; i < 63; i++) {
      const y = H + 203 + rand(i) * 146;
      if (y > 1282) continue;
      disk(
        ((((921 * rand(i * 2 + 7) - 48 * t) % 921) + 921) % 921) - 50,
        y,
        2 + rand(i) * 22,
        "#ffe1a95e",
        0.93,
      );
    }
    for (let i = 0; i < 11; i++) {
      const x = ((((830 + 51 * i - 65 * t) % 960) + 960) % 960) - 120,
        y = 630 + 55 * sin(t * 0.52 + 4.1 * i) + 199 * rand(i);
      if (x < -18 || x > 738) continue;
      const h = 13 * sin(5 * t + i);
      path(
        [
          [x - 18, y + h],
          [x - 5, y - 6, x, y],
          [x + 6, y - 7, x + 18, y + h],
          [x + 7, y - 4, x, y + 4],
          [x - 6, y - 4, x - 18, y + h],
        ],
        "#773b2b",
      );
    }
    const initials =
      (Array.from(d.first.trim())[0] || "") + " " + (Array.from(d.second.trim())[0] || "");
    balloon(t, 745 - t * 17, 784 - 37 * t + 0.76 * rise * 170, 0.61, 1, 2);
    balloon(t, -229 + t * 31, 943 - t * 38 + 20 * sin(0.76 * t), 0.54, 3, 6);
    // Central monogram balloon rises to meet the camera, then passes overhead.
    balloon(
      t,
      376 + 50 * cos(t * 0.66) - 147 * ramp(6.71, 11.8, t),
      757 - 37 * t + 21 * cos(0.84 * t) - 843 * ramp(7.06, 11.6, t),
      1.36 + 0.51 * ramp(0.5, 8.2, t),
      0,
      9,
      initials,
    );
    balloon(t, 772 - 115 * ramp(10, 16, t), 1407 - (t - 7) * 118, 0.78, 2, 3);
    balloon(t, 41 + 55 * sin(0.48 * t), 1372 - (t - 7) * 101, 0.89, 1, 0);
    balloon(t, 545 + 26 * sin(0.72 * t), 1855 - 68 * t + 53 * appear, 0.87, 0, 22, initials);
    balloon(t, 185 + 74 * cos(t * 0.47), 1917 - 61 * t, 1.01, 1, 57, initials);
    // Two layers of high mist briefly veil the landscape and reveal the date.
    c.save();
    c.globalAlpha = ramp(8, 11, t) - ramp(16.56, 19.2, t);
    for (let j = 0; j < 4; j++)
      cloud(
        288 + 67 * j + 51 * sin(0.62 * t + j),
        1073 + j * 118 + 58 * cos(0.86 * t + j),
        2.2,
        0.58,
      );
    c.restore();
    function plate(y, depth) {
      c.save();
      c.translate(360, y);
      c.scale(1, depth);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 500);
      g.addColorStop(0, "#fff2cc");
      g.addColorStop(0.4, "#fff0c6f3");
      g.addColorStop(0.7, "#fff1cdaf");
      g.addColorStop(1, "#ffe3be00");
      disk(0, 0, 500, g);
      c.restore();
    }
    function panel(a, b, fn) {
      const alpha = ramp(a, a + 0.95, t),
        f = ramp(b - 0.62, b, t);
      if (f >= alpha) return;
      c.save();
      c.globalAlpha *= alpha - f;
      c.translate(0, 28 * (1 - alpha) - f * 22);
      fn();
      c.restore();
    }
    function flourish(y) {
      flower(360, y, 19, 1, "#b86732");
      for (let s of [-1, 1]) {
        line(360 + 26 * s, y, 360 + 101 * s, y, 1.25, "#b45e2c");
        disk(360 + 107 * s, y, 3, "#b45e2c");
      }
    }
    function label(text, y) {
      type(text.toUpperCase(), y, "Arial", 19, "#74351c", 626, 5);
    }
    panel(-1, 3.64, () => {
      plate(193, 0.5);
      label("With our families", 121);
      type(d.welcome, 219, "FilmItalic", 98, dark);
      flourish(311);
    });
    panel(3.45, 8.93, () => {
      plate(203, 0.52);
      label("The " + d.occasion + " of", 95);
      type(d.first + " & " + d.second, 207, "FilmScript", 138, ink, 629);
      label(d.city, 318);
    });
    panel(8.84, 14.4, () => {
      plate(661, 0.68);
      flourish(495);
      label("Save the date", 564);
      type(d.date, 677, "FilmSerif", 83, dark, 550);
      type(d.time, 778, "FilmItalic", 63, ink);
      flourish(863);
    });
    panel(14.21, 19.28, () => {
      plate(358, 0.67);
      label("Our destination", 222);
      type(d.venue, 321, "FilmSerif", 86, dark);
      type(d.city, 421, "FilmItalic", 78, ink);
      flourish(516);
    });
    panel(19.07, 25, () => {
      plate(183, 0.55);
      label(d.closing, 81);
      type(d.first + " & " + d.second, 193, "FilmScript", 143, ink);
      type(d.date + "   ·   " + d.time, 297, "FilmSerif", 38, ink, 618);
    });
    c.restore();
  }
  return draw;
}

// Arcade. A camera crosses four colonnades and the wedding terrace above the sea.
export default function createScene({ createCanvas }) {
  const { PI, sin, cos, abs, max, min, floor } = Math,
    TAU = PI * 2;
  const sat = (x) => max(0, min(1, x)),
    ramp = (a, b, x) => ((x = sat((x - a) / (b - a))), x * x * (3 - 2 * x));
  const hash = (i) => {
    let x = sin(i * 52.371 + 56.13) * 8736.145;
    return x - floor(x);
  };
  let grain;
  function draw(c, t, d, A) {
    c.save();
    c.lineJoin = "round";
    const leave = ramp(17.4, 22.8, t),
      sunset = ramp(10, 24, t);
    const Z = 2.52 * t - 3.6 * ramp(19, 24, t),
      eye = 2.48 + 0.21 * sin(t * 0.68) + 0.74 * leave,
      offset = 0.54 * sin(t * 0.47 - 0.6);
    const H = 508 + 32 * sin(t * 0.57) + 123 * leave;
    const project = (x, y, z) => [360 + ((x - offset) * 654) / (z - Z), H + (y * 654) / (z - Z)];
    function grad(x, y, xx, yy, ...colors) {
      const g = c.createLinearGradient(x, y, xx, yy);
      colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
      return g;
    }
    function fill(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function line(x, y, X, Y, color, w) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    function poly(a, col) {
      c.beginPath();
      for (const p of a) c.lineTo(...p);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    function dot(x, y, r, col, ry = r) {
      c.beginPath();
      c.ellipse(x, y, r, ry, 0, 0, TAU);
      c.fillStyle = col;
      c.fill();
    }
    function sky() {
      fill(0, 0, 720, H + 1, grad(0, 0, 0, H, "#0b8f9e", "#5ccbc3", "#ffe8b8"));
      fill(0, 0, 720, H + 1, "rgba(255,149,107," + 0.37 * sunset + ")");
      const sunX = 490 - 103 * sunset - 16 * offset,
        sunY = H - 236 + 141 * sunset;
      const glow = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, 313);
      glow.addColorStop(0, "#fffed3");
      glow.addColorStop(0.26, "#fff6b388");
      glow.addColorStop(1, "#fff39100");
      dot(sunX, sunY, 313, glow);
      dot(sunX, sunY, 76, "#fffdd7");
      for (let j = 0; j < 38; j++) {
        let a = hash(j) * 1360 - 327 + t * 2.77,
          b = hash(j + 55) * 317 + H - 370;
        dot(a, b, 19 + 85 * hash(j + 22), "#ffe7c659", 0.55 + 4.8 * hash(j + 77));
      }
      fill(0, H, 720, 1280 - H, grad(0, H, 0, 1236, "#6bbdb4", "#007c89", "#005466", "#063948"));
      for (let side of [-1, 1]) {
        c.save();
        if (side < 0) {
          c.translate(720, 0);
          c.scale(-1, 1);
        }
        const X = side > 0 ? 241 : 145;
        for (let j = 0; j < 3; j++) {
          const w = X + 52 - j * 54 + 4 * offset * side;
          const q = [
            [-22, H + j * 6],
            [w, H + j * 6],
          ];
          for (let i = w; i >= -28; i -= 6)
            q.push([
              i,
              H -
                (1 - i / w) *
                  ((side > 0 ? 90 : 45) +
                    j * 20 +
                    22 * cos(i * 0.056 + j * 4) +
                    16 * cos(i * 0.13) +
                    7 * hash(i)),
            ]);
          poly(q, ["#b8bfa6", "#6e9c89", "#1c706b"][j]);
          if (j === 2)
            for (let k = 0; k < 32; k++) {
              let u = w * hash(317 + k),
                v = H - 41 * (1 - u / w) * hash(609 + k) - 6;
              fill(u, v, 7, 7, k % 4 ? "#fff5d7" : "#f9ac86");
              fill(u, v, 7, 2, "#ca5739");
            }
        }
        c.restore();
      }
      for (let i = 0; i < 660; i++) {
        const y = hash(i * 13) ** 2,
          x = ((hash(i * 31 + 15) * 834 + t * 2.7) % 834) - 57;
        const a = hash(i + 58),
          glare = sat(1 - abs(x - sunX) / (29 + 210 * y));
        fill(
          x,
          H + 492 * y + 1.4 * sin(i + 2 * t),
          3 + (7 + 43 * y) * a,
          0.8 + 2.46 * y,
          glare > 0.4 + sin(i + t * 2) * 0.22 ? "#fff2b79e" : "#b2ead955",
        );
      }
      for (let j = 0; j < 3; j++) {
        const x = 20 + t * (8 + j * 1.5) + j * 162 + offset * 4,
          y = H + 38 + 36 * j + 2 * sin(t * 2 + j);
        c.save();
        c.translate(x, y);
        c.scale(0.34 + j * 0.32, 0.34 + j * 0.32);
        c.rotate(0.035 * sin(t * 1.7 + j));
        poly(
          [
            [-30, -7],
            [39, -9],
            [24, 1],
            [-23, 1],
          ],
          "#8a4524",
        );
        line(0, -93, 0, -7, "#723916", 2);
        poly(
          [
            [4, -86],
            [36, -14],
            [5, -13],
          ],
          "#fff4d2",
        );
        poly(
          [
            [-3, -75],
            [-27, -11],
            [-3, -12],
          ],
          "#ffd596",
        );
        for (let a = 0; a < 8; a++)
          fill(-26 + 14 * sin(t * 2 + a), a * 4 + 2, 41 - a * 3, 2, "#ffcb946b");
        c.restore();
      }
      for (let i = 0; i < 9; i++) {
        const x = ((t * 45 + 52 * i) % 990) - 112,
          y = H - 185 - 65 * sin(0.4 * t + 2 + i * 0.44) + hash(i) * 51;
        const v = 13 * sin(6 * t + i * 1.7);
        c.beginPath();
        c.moveTo(x - 18, y - v);
        c.quadraticCurveTo(x - 4, y - 13, x, y);
        c.quadraticCurveTo(x + 6, y - 13, x + 18, y - v);
        c.quadraticCurveTo(x + 7, y - 8, x, y + 4);
        c.quadraticCurveTo(x - 6, y - 7, x - 18, y - v);
        c.fillStyle = "#22515a";
        c.fill();
      }
    }
    const gates = [
      [8.6, 3.75, 2.7, "#ef9468", "#ac523a", "#ffc28f"],
      [19, 4.12, 2.3, "#83c9bb", "#226962", "#ddedcf"],
      [32, 4.6, 2.8, "#ee764a", "#a94034", "#ffb763"],
      [45, 5.5, 2.62, "#ffddae", "#d98960", "#fff4cd"],
    ];
    const end = 57.7;
    function tiles() {
      const edge = project(0, eye, end)[1];
      if (edge > 1280) return;
      fill(
        0,
        edge,
        720,
        1281 - edge,
        grad(0, edge, 0, 1280, "#e5b080", "#ea9162", "#80543c", "#604531"),
      );
      const near = Z + 1;
      const panel = (a, b, z1, z2, col) =>
        poly(
          [project(a, eye, z1), project(b, eye, z1), project(b, eye, z2), project(a, eye, z2)],
          col,
        );
      panel(
        -2.42,
        2.42,
        end,
        near,
        grad(0, edge, 0, 1280, "#86c8b5", "#24786f", "#114d50", "#0d4147"),
      );
      for (const side of [-1, 1]) {
        for (const [x, w, col] of [
          [2.58, 0.1, "#ffdb9f"],
          [2.86, 0.18, "#1b6d62"],
          [3.18, 0.09, "#ffeab1"],
          [2.12, 0.027, "#d6ca8c"],
        ])
          panel(x * side, (x + w) * side, end, near, col);
      }
      for (let i = 0; i < 50; i++) {
        const z = end - i * 1.33;
        if (z < Z + 2) break;
        line(...project(-19, eye, z), ...project(19, eye, z), "#ffd49b4a", 0.76);
        for (let k of [-1, 1]) {
          poly(
            [
              [2.63 * k, z],
              [2.13 * k, z + 0.51],
              [1.8 * k, z],
              [2.13 * k, z - 0.51],
            ].map(([x, Z]) => project(x, eye, Z)),
            "#f6cb8371",
          );
        }
      }
      c.save();
      c.beginPath();
      c.rect(0, edge, 720, 1280 - edge);
      c.clip();
      for (const [z, w] of gates) {
        if (z + 4 < near) continue;
        let dx = 0.51 * sin(t * 0.51);
        for (let s of [-1, 1]) {
          const p = [
            [w * s, z],
            [(w + 10) * s, z],
            [(w + 10) * s - 7 + dx, z + 3.7],
            [w * s - 7 + dx, z + 3.7],
          ];
          poly(
            p.map(([x, y]) => project(x, eye, max(near, y))),
            "#3f33405e",
          );
        }
      }
      c.restore();
    }
    function architecture(o, k) {
      const [z, r, s, lit, shade, rim] = o;
      if (z < Z + 2) return;
      const ratio = 654 / (z - Z);
      if ((r - abs(offset)) * ratio > 600 && H - (s + r * 0.8) * ratio < -40) return;
      const pillar = (x, w, y1, y2, paint) => fill(x, y1, w, y2 - y1, paint);
      // Inner barrel, then the nearer reveal and inlaid surround.
      for (let j of [1, 0]) {
        c.save();
        let sz = 654 / (z - Z + j * 0.86),
          mid = 360 - offset * sz;
        c.translate(mid, H);
        c.scale(sz, sz);
        function arch(radius) {
          c.beginPath();
          c.moveTo(-radius, eye);
          c.lineTo(-radius, -s);
          c.arc(0, -s, radius, PI, 2 * PI);
          c.lineTo(radius, eye);
        }
        arch(r);
        c.lineTo(32, eye);
        c.lineTo(32, -44);
        c.lineTo(-32, -44);
        c.lineTo(-32, eye);
        c.closePath();
        c.fillStyle = j
          ? grad(-r, 0, r, 0, rim, shade, shade, "#593133")
          : grad(-6, -6, 5, 3, rim, lit, lit, shade);
        c.fill();
        if (!j) {
          c.save();
          c.clip();
          for (let j = 0; j < 3; j++) {
            let y = -s - r - 1.55;
            let width = 1 + j * 0.29;
            c.beginPath();
            c.arc(0, y, width, Math.PI, TAU);
            c.strokeStyle = rim;
            c.lineWidth = 0.042;
            c.stroke();
            line(-15, y - j * 0.13, -width, y - j * 0.13, rim, 0.034);
            line(15, y - j * 0.13, width, y - j * 0.13, rim, 0.034);
          }
          for (let j = 0; j < 17; j++) {
            const ang = (PI * j) / 16;
            line(
              0.3 * cos(ang),
              -s - r - 1.55 - 0.3 * sin(ang),
              0.88 * cos(ang),
              -s - r - 1.55 - 0.88 * sin(ang),
              rim,
              0.067,
            );
          }
          let sun = 1.47 * sin(t * 0.26 + k);
          poly(
            [
              [-14, -22],
              [sun + 7, -22],
              [sun - 4, 3.3],
              [-14, 3.3],
            ],
            "#70373236",
          );
          c.restore();
          for (const [w, col, l] of [
            [0.12, shade, 0.17],
            [0.19, rim, 0.08],
            [0.28, shade, 0.035],
            [0.42, rim, 0.06],
            [0.58, rim, 0.02],
            [0.74, rim, 0.023],
            [0.92, shade, 0.056],
          ]) {
            arch(r + w);
            c.strokeStyle = col;
            c.lineWidth = l;
            c.stroke();
          }
          for (let i = 0; i <= 44; i++) {
            const b = (i * PI) / 44;
            line(
              (r + 0.45) * cos(b),
              -s - (r + 0.45) * sin(b),
              (r + 0.89) * cos(b),
              -s - (r + 0.89) * sin(b),
              i % 4 ? rim : shade,
              0.021,
            );
          }
          for (let side of [-1, 1]) {
            c.save();
            c.scale(side, 1);
            pillar(r, 0.92, -s, eye, grad(r, 0, r + 0.92, 0, shade, lit, rim, lit, shade));
            for (let q = 0; q < 7; q++)
              line(r + 0.13 + q * 0.108, -s, r + 0.13 + q * 0.108, eye, shade, 0.02);
            for (let g of [-s, eye - 0.41]) {
              for (let h = 0; h < 3; h++) {
                const x = r - 0.16 + h * 0.046,
                  z = 1.24 - h * 0.11;
                pillar(
                  x,
                  z,
                  g + h * 0.125,
                  g + (h + 1) * 0.125,
                  grad(x, 0, x + z, 0, shade, rim, rim, lit, shade),
                );
              }
              pillar(r, 0.92, g + 0.375, g + 0.48, "#5b2d2539");
            }
            if (k === 0 || k === 3) {
              c.translate(r + 0.5, -s - r * 0.975);
              c.scale(-1, 1);
              c.rotate(0.02 * sin(t) + 0.2);
              c.drawImage(A["arcade-bougainvillea.webp"], 0, 0, 3.9, 5.3);
            }
            c.restore();
          }
        }
        c.restore();
      }
    }
    function grille() {
      // Both halves of a sunburst brass gate swing on their own hinges.
      const z = 8.54,
        angle = ramp(0.36, 2.58, t) * 1.72;
      if (t > 2.57) return;
      for (const s of [-1, 1]) {
        const map = (x, y) =>
          project((3.73 - (3.73 - x) * cos(angle)) * s, y, z + (3.73 - x) * sin(angle));
        const rail = (x, y, u, v, r = 0.045) => {
          const w = (654 / (z - Z)) * r;
          line(...map(x, y), ...map(u, v), "#7b471e", w * 1.6);
          line(...map(x, y), ...map(u, v), "#ffd583", w);
        };
        for (let j = 0; j <= 12; j++) {
          const x = (3.73 * j) / 12;
          rail(x, 2.48, x, -2.22, 0.024);
          const a = (PI * j) / 24;
          rail(0.92 * sin(a), -2.22 - 0.92 * cos(a), 3.73 * sin(a), -2.22 - 3.73 * cos(a), 0.027);
          if (j) {
            const b = a - PI / 24;
            for (let r of [0.88, 3.32, 3.73])
              rail(r * sin(a), -2.22 - r * cos(a), r * sin(b), -2.22 - r * cos(b));
          }
        }
        rail(0, -5.95, 0, eye, 0.094);
        for (let y of [-2.22, -2.05, eye - 0.2, eye]) rail(0, y, 3.73, y, 0.052);
        for (let j = 0; j < 7; j++) rail(0, 1.52 + 0.05 * j, 0.11, 1.52 + 0.05 * j, 0.1);
      }
    }
    function palm(x, z, h) {
      if (z < Z + 0.45) return;
      const s = 654 / (z - Z),
        [u, v] = project(x, eye, z);
      if (abs(u - 360) > 360 + s * 4.3) return;
      c.save();
      c.globalAlpha *= ramp(0.45, 1.55, z - Z);
      c.translate(u, v);
      c.scale(s, s);
      const side = x < 0 ? 1 : -1;
      c.scale(side, 1);
      dot(-0.4, 0, 0.8, "#70353165", 0.094);
      poly(
        [
          [-0.62, -1],
          [0.62, -1],
          [0.36, 0],
          [-0.36, 0],
        ],
        grad(-0.62, 0, 0.62, 0, "#782f28", "#d56539", "#ffb775", "#a2472c"),
      );
      fill(-0.66, -1.1, 1.32, 0.2, "#eee1a1");
      for (let j = 0; j < 9; j++)
        line(-0.53 + j * 0.131, -0.86, -0.35 + j * 0.086, -0.05, "#ffcd927a", 0.028);
      for (let k of [-0.42, -0.32]) line(-0.455, k, 0.455, k, "#ffd68d", 0.042);
      for (let j = 0; j < 12; j++) {
        const q = j / 11,
          a = q * PI - 1.56;
        const b = a + 0.8 * sin(q * 13.9 + t * 1.24) * 0.08,
          l = h * (0.72 + 0.26 * hash(j + x));
        c.save();
        c.translate(0, -1);
        c.rotate(b * 0.84);
        const tone = grad(-0.35, -1, 0.4, -2, "#185752", j % 2 ? "#309476" : "#539868", "#0b4344");
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-0.49, -l * 0.63, -0.36, -l * 0.94, 0.32, -l);
        c.bezierCurveTo(-0.05, -l * 0.72, 0.72, -l * 0.49, 0, 0);
        c.fillStyle = tone;
        c.fill();
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-0.15, -l * 0.56, 0.32, -l);
        c.strokeStyle = "#ffce757d";
        c.lineWidth = 0.018;
        c.stroke();
        c.restore();
      }
      c.restore();
    }
    sky();
    tiles();
    for (let k = gates.length - 1; k >= 0; k--) {
      let z = gates[k][0];
      for (let side of [-1, 1]) palm(side * (k === 3 ? 4.4 : 3.65), z + 6, 3.36);
      architecture(gates[k], k);
      for (let side of [-1, 1]) palm(side * (k === 3 ? 4.9 : 3.81), z - 0.74, 2.1);
    }
    grille();
    // Frame at the edge of the wedding terrace.
    c.save();
    c.globalAlpha = leave;
    for (let s of [-1, 1]) {
      c.save();
      c.translate(s < 0 ? 720 : 0, 0);
      c.scale(s, 1);
      c.rotate(0.022 * sin(0.91 * t));
      c.drawImage(A["arcade-bougainvillea.webp"], -69, -52, 383, 428);
      c.restore();
    }
    c.restore();
    for (let i = 0; i < 36; i++) {
      const y = ((t * (57 + 50 * hash(i)) + hash(i + 19) * 1440) % 1440) - 90;
      const x = hash(i + 56) * 947 - 48 + 0.12 * sin(i) * y + 49 * sin(1.6 * t + i);
      c.save();
      c.translate(x, y);
      c.rotate(t * 1.62 + i);
      c.scale(0.5 + 0.5 * hash(i * 37), sin(i * 0.88 + t * 2.77));
      c.fillStyle = i % 2 ? "#ed3678" : "#fd94a5";
      c.beginPath();
      c.moveTo(-11, 0);
      c.quadraticCurveTo(5, -11, 10, 0);
      c.quadraticCurveTo(1, 12, -11, 0);
      c.fill();
      c.restore();
    }
    fill(
      0,
      590,
      720,
      690,
      grad(0, 590, 0, 1280, "#032f3400", "#082f3a9f", "#09292eeb", "#092b31e0"),
    );
    if (!grain) {
      let el = createCanvas();
      el.width = el.height = 162;
      let cx = el.getContext("2d"),
        im = cx.createImageData(162, 162);
      for (let i = 0; i < im.data.length; i += 4) im.data.set([232, 188, 136, hash(i) * 24], i);
      cx.putImageData(im, 0, 0);
      grain = c.createPattern(el, "repeat");
    }
    fill(0, 0, 720, 1280, grain);
    c.textAlign = "center";
    c.textBaseline = "middle";
    function type(text, y, size, face, gap = 0, col = "#fff2d4", w = 638) {
      c.save();
      c.font = size + 'px "' + face + '"';
      c.letterSpacing = gap + "px";
      c.fillStyle = col;
      c.shadowColor = "#083534";
      c.shadowBlur = 12;
      c.fillText(text, 360 + gap * 0.5, y, w);
      c.restore();
    }
    function rays(y, scale = 1) {
      c.save();
      c.translate(360, y);
      c.scale(scale, scale);
      for (let j = 0; j <= 22; j++) {
        const b = (j * PI) / 22,
          r = 42 + 9 * (j % 2) + 4 * sin(t * 2);
        line(22 * cos(b), -22 * sin(b), r * cos(b), -r * sin(b), "#f7cf79", 1.6);
      }
      for (let i = 0; i < 3; i++) line(-70 + i * 14, i * 6, 70 - i * 14, i * 6, "#fbd690", 1.3);
      c.restore();
    }
    function lineUp(a, b, func) {
      const beat = ramp(a, a + 0.96, t),
        fade = ramp(b - 0.7, b, t);
      if (beat <= fade) return;
      c.save();
      c.globalAlpha = beat - fade;
      c.translate(0, (1 - beat) * 42 - fade * 22);
      func();
      c.restore();
    }
    lineUp(-1, 4.04, () => {
      rays(893);
      type(d.welcome.toUpperCase(), 957, 19, "Arial", 5.8);
      type("Our " + d.occasion, 1057, 86, "FilmItalic");
      type(d.city.toUpperCase(), 1160, 18, "Arial", 6.5, "#fed894");
    });
    lineUp(3.8, 9.36, () => {
      type("THE " + d.occasion.toUpperCase() + " OF", 783, 18, "Arial", 5.6, "#fcce80");
      type(d.first, 888, 118, "FilmSerif", 2);
      type("and", 995, 80, "FilmScript", 0, "#ffd18e");
      type(d.second, 1091, 121, "FilmSerif", 2);
    });
    lineUp(9.22, 14.24, () => {
      rays(839);
      type("SAVE THE DATE", 918, 18, "Arial", 6.2, "#ffd994");
      type(d.date, 1013, 78, "FilmSerif");
      type(d.time, 1113, 60, "FilmItalic");
    });
    lineUp(14.04, 19.63, () => {
      type("MEET US AT", 851, 21, "Arial", 6, "#ffde9a");
      type(d.venue, 953, 95, "FilmSerif");
      type(d.city, 1056, 76, "FilmItalic");
      type(d.time + "     ·     " + d.date, 1145, 33, "FilmSerif", 1);
    });
    lineUp(19.49, 25, () => {
      rays(841);
      type(d.closing, 948, 74, "FilmItalic");
      type(d.first + " & " + d.second, 1055, 79, "FilmSerif");
      type(d.date.toUpperCase(), 1153, 21, "Arial", 5, "#ffd58f");
    });
    c.restore();
  }
  return draw;
}

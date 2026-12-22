// Mayur • meenakari enamel and beaten gold on malachite.
export default function createScene({ Path2D, createCanvas }) {
  const { sin, cos, PI, min, max, abs } = Math,
    TAU = 2 * PI,
    clip = (x) => min(1, max(0, x)),
    ramp = (a, b, x) => {
      let z = clip((x - a) / (b - a));
      return z * z * (3 - 2 * z);
    };
  let c,
    seed = 49259;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const path = (d, f, k, w = 1) => {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (k) {
      c.lineWidth = w;
      c.strokeStyle = k;
      c.stroke(p);
    }
  };
  const oval = (x, y, a, b, f, k, w = 1, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, a, b, r, 0, TAU);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (k) {
      c.lineWidth = w;
      c.strokeStyle = k;
      c.stroke();
    }
  };
  const grad = (g, list) => {
    list.forEach((v, i) => g.addColorStop(i / (list.length - 1), v));
    return g;
  };
  const gold = (x, y, u, v) =>
    grad(c.createLinearGradient(x, y, u, v), [
      "#89541b",
      "#fff8c5",
      "#dc9f3c",
      "#ffffda",
      "#d88b29",
      "#ffe292",
      "#a56423",
    ]);
  const rad = (x, y, r, ...k) => grad(c.createRadialGradient(x, y, 0, x, y, r), k);
  const blob = (x, y, r, k) => oval(x, y, r, r, rad(x, y, r, k, k.slice(0, 7) + "00"));
  const layer = (w, h, s, render) => {
    const cv = createCanvas();
    cv.width = w * s;
    cv.height = h * s;
    let old = c;
    c = cv.getContext("2d");
    c.scale(s, s);
    render();
    c = old;
    return cv;
  };
  const leaf = "M0 -9 C-14 -9 -13 -26 0 -41 C13 -26 14 -9 0 -9Z";
  function flower(x, y, r, phase = 0) {
    c.save();
    c.translate(x, y);
    c.scale(r / 42, r / 42);
    c.rotate(phase);
    for (let i = 0; i < 9; i++) {
      c.rotate(TAU / 9);
      path(
        leaf,
        grad(c.createLinearGradient(0, -10, 0, -40), ["#d88648", "#f9b58d", "#ffedde"]),
        "#dcaf62",
        1.4,
      );
      path("M0 -9L0 -39", null, "#b98654", 0.7);
    }
    oval(0, 0, 11, 11, gold(-9, -8, 8, 7));
    oval(0, 0, 6, 6, "#af4334", "#7e4b21", 1);
    c.restore();
  }
  function feather(i) {
    return layer(101, 435, 2, () => {
      c.translate(50, 430);
      // Each vane has a gold barb, dark refractory edge, central spine and an enamel ocellus.
      for (let side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        path(
          "M0 0 Q8 -230 39 -337 C51 -396 21 -405 0 -423Z",
          grad(c.createLinearGradient(0, -195, 38, -387), [
            "#043032",
            "#026b64",
            "#218579",
            "#12484b",
            "#296d5d",
          ]),
          "#063737",
          1.5,
        );
        for (let j = 0; j < 145; j++) {
          const y = -94 - j * 2.18,
            w =
              7 +
              min(20, j * 0.18) +
              18 * Math.exp(-((j - 115) ** 2) / 230) -
              max(0, j - 135) * 1.8;
          path(
            "M0 " + y + " Q" + w * 0.7 + " " + (y - 7) + " " + w + " " + (y - (19 + rand() * 4)),
            null,
            ["#8eab6f", "#0b3328", "#81c3a0", "#1aa88d", "#125348", "#eca752"][j % 6] +
              (j % 7 ? "aa" : "ff"),
            j % 5 ? 0.8 : 1.6,
          );
        }
        c.restore();
      }
      path("M-2 0 L0 -365 L2 0", gold(-2, -310, 3, -310));
      c.translate(0, -373);
      const shape = "M0 -43 C-15 -28 -36 -20 -34 4 C-32 49 30 47 34 5 C36 -21 15 -28 0 -43Z";
      const tones = [
        gold(-30, -40, 20, 36),
        "#9d4c16",
        gold(-27, -12, 36, 24),
        i % 2 ? "#1cc1b1" : "#80d6b0",
        "#005481",
        "#022649",
        "#03152d",
      ];
      for (let j = 0; j < tones.length; j++) {
        c.save();
        c.translate(0, j * 0.8);
        c.scale(1 - j * 0.105, 1 - j * 0.107);
        path(shape, tones[j]);
        c.restore();
      }
      path("M-10 15Q-1 6 11 15 Q0 8 -10 15Z", "#2abcd4");
      oval(-6, -8, 4, 5, "#d2fff8");
      oval(-1, -2, 1.6, 1.6, "#fff");
      for (let j = -8; j <= 8; j++)
        oval(sin(j * 0.22) * 36, cos(j * 0.22) * 40, 1.5, 1.5, "#fff5c2");
    });
  }
  let wall, plumes, base;
  function build() {
    seed = 49259;
    wall = layer(720, 1280, 1, () => {
      c.fillStyle = rad(360, 466, 810, "#218682", "#075952", "#053931", "#002525", "#021d1a");
      c.fillRect(0, 0, 720, 1280);
      const gilt = gold(63, 30, 637, 958);
      for (let i = 0; i < 120; i++) {
        const a = (i * PI) / 60;
        c.save();
        c.translate(360, 620);
        c.rotate(a);
        path("M0 0 L-18 -804 L18 -804Z", i % 2 ? "#e6cc6a0a" : "#00091c12");
        c.restore();
      }
      for (let x = 0; x <= 720; x += 60)
        for (let y = 0; y <= 1290; y += 80) {
          c.save();
          c.translate(x, y);
          c.globalAlpha = 0.12;
          path("M0 -38 Q10 -8 30 0 Q10 8 0 38 Q-10 8 -30 0 Q-10 -8 0 -38Z", null, "#eab35c", 1);
          oval(0, 0, 3, 4, "#efc072");
          c.restore();
        }
      for (let lr of [-1, 1]) {
        c.save();
        c.translate(360, 0);
        c.scale(lr, 1);
        const arch =
          "M0 36 C28 77 135 37 155 137 Q256 101 254 227 Q344 217 324 361 L324 1092 Q230 1092 224 1202 Q75 1181 0 1248";
        path(arch + "L0 1280L360 1280V0L0 0Z", "#031f20", gilt, 7);
        for (let i = 0; i < 5; i++) {
          c.translate(4, 1);
          path(arch, null, i % 2 ? "#072e2d" : gilt, i === 4 ? 2 : 1);
        }
        c.restore();
        c.save();
        c.translate(360, 0);
        c.scale(lr, 1);
        for (let end of [0, 1]) {
          c.save();
          if (end) {
            c.translate(0, 1280);
            c.scale(1, -1);
          }
          for (let i = 0; i < 28; i++) {
            const x = 22 + 11.9 * i,
              y = 18 + 268 * Math.pow(x / 355, 3.6);
            c.save();
            c.translate(x, y);
            c.rotate(i * 0.037 + (i % 2 ? -1.1 : 1.7));
            c.scale(0.7, 1.15);
            path(leaf, "#147269", gilt, 1.5);
            path("M0 -10L0 -38", null, "#bd893e");
            c.restore();
            oval(x, y, 3, 3, "#f5c26d");
          }
          for (const [x, y, r] of [
            [101, 45, 17],
            [171, 57, 26],
            [226, 84, 31],
            [281, 139, 30],
            [307, 201, 19],
            [338, 253, 17],
            [314, 45, 45],
          ])
            flower(x, y, r, x * 0.03);
          c.restore();
        }
        c.restore();
      }
      c.strokeStyle = gilt;
      c.lineWidth = 3;
      c.strokeRect(11, 11, 698, 1258);
      c.lineWidth = 1;
      c.strokeRect(20, 20, 680, 1240);
      for (let i = 0; i < 27000; i++) {
        c.fillStyle = rand() < 0.5 ? "#fffde910" : "#0409211a";
        c.fillRect(rand() * 720, rand() * 1280, rand() * 2, rand() * 2);
      }
    });
    plumes = [feather(0), feather(1)];
    base = layer(460, 125, 1.5, () => {
      c.translate(230, 0);
      for (let j = -6; j <= 6; j++) {
        c.save();
        c.translate(j * 23, 24 + 10 * cos(j * 0.25));
        c.rotate(j * 0.17);
        c.scale(1.8, 1.6);
        path(leaf, "#2b897a", gold(0, -3, 0, -40));
        c.restore();
      }
      for (let j = -8; j <= 8; j++)
        flower(j * 20, 22 + 19 * cos(j * 0.2), j % 2 ? 18 : 25, j * 0.19);
      for (let j = 0; j < 4; j++)
        oval(0, 74 - j * 6, 146 + j * 9, 14, gold(-146, -4, 156, 70), "#8a5412");
      for (let j = -12; j <= 12; j++) {
        const x = j * 11.5;
        oval(x, 75 + 12 * cos(j * 0.12), 4, 6, "#ebae45", "#fff4c6");
      }
    });
  }

  function peacock(t) {
    const lift = sin(t * 2.14) * 4,
      turn =
        sin(t * 0.95) * 0.12 +
        0.36 * (ramp(7.2, 8.1, t) - ramp(9.1, 10.3, t)) +
        0.23 * (ramp(15.2, 15.9, t) - ramp(17, 18, t));
    c.save();
    c.translate(0, lift * 0.3 - 32);
    const g = gold(-68, -188, 65, 38),
      feather = grad(c.createLinearGradient(-40, -108, 84, -87), [
        "#006259",
        "#0fb09f",
        "#01304d",
        "#001d46",
        "#36154b",
      ]);
    for (let i of [-1, 1]) {
      c.save();
      c.scale(i, 1);
      path("M18 3L19 51L35 57L23 56L29 63L17 58L1 59L12 52L7 9", g, "#693402", 1.3);
      c.restore();
    }
    oval(0, -35, 70, 79, rad(-25, -42, 108, "#1889c8", "#074f9f", "#042954", "#011930"), g, 3);
    c.save();
    c.translate(-3, -76);
    c.rotate(-0.04 + turn * 0.58);
    // The neck arches and dips from the shoulder, independently of the wings.
    const neck =
      "M-40 30 C-34 -26 2 -77 -24 -113 Q-75 -147 -40 -176 C-3 -206 12 -155 14 -120 C22 -57 45 -33 41 30 Q3 88 -40 30";
    path(
      neck,
      grad(c.createLinearGradient(-52, 0, 43, -6), [
        "#5aebe1",
        "#065cc0",
        "#062688",
        "#07195d",
        "#0a193b",
      ]),
      g,
      2.6,
    );
    path("M-34 12 C-24 -37 6 -69 -18 -119", null, "#85e1fc8a", 3.2);
    c.translate(-31, -151);
    c.rotate(-turn);
    for (let j = -3; j <= 3; j++) {
      c.save();
      c.rotate(0.38 + j * 0.18 + 0.06 * sin(t * 2 + j * 0.16));
      path("M0 -18 L0 -65", null, "#efc277", 1.7);
      oval(0, -65, 5.2, 10, "#069187", g, 1.7);
      oval(0, -66, 2.4, 5, "#06296a");
      c.restore();
    }
    path("M-36 -1 L-63 14 L-30 10 L-20 0", gold(-39, -1, -36, 13), "#6b411e", 1.3);
    path("M-61 13L-38 7", null, "#573317", 1);
    path(
      "M-39 5 C-43 -19 -22 -36 8 -33 Q49 -30 42 26 C18 58 -13 45 -19 22Z",
      rad(-16, -29, 75, "#02c7ec", "#0d4ab7", "#08215b"),
      g,
      2,
    );
    path("M-37 -2 Q3 -31 33 -7 Q12 -8 -3 12 Q-9 19 -32 1Z", "#fff2c3");
    path("M-31 7 Q-7 20 21 11 Q-9 35 -31 7Z", "#45dbc9");
    c.save();
    c.translate(-13, -3);
    c.scale(1, 0.09 + 0.91 * min(1, abs(sin(1.19 * t + 0.2)) * 11));
    oval(0, 0, 10, 8, "#07131f", "#aa7c35", 1.7);
    oval(-1, 0, 4.9, 6, "#4c241a");
    oval(-2, 0, 4, 5, "#0a0907");
    oval(-4, -3, 2.6, 2.6, "#fff");
    c.restore();
    oval(22, 10, 6, 6, "#c69541", "#fff1d0", 2);
    oval(22, 10, 2, 2, "#983743");
    c.restore();
    for (let j = 0; j < 3; j++)
      for (let i = -5; i <= 5; i++)
        oval(i * 7, -93 + 6 * j + 19 * cos(i * 0.27), 3.7, 3.7, g, "#fff8b3", 1);
    oval(0, -49, 11, 15, g);
    oval(0, -49, 6, 9, "#ae1d40", "#fdc679", 2);
    for (let i of [-1, 1]) {
      c.save();
      c.scale(i, 1);
      c.translate(47, -57);
      c.rotate(-0.04 - 0.16 * (1 + sin(1.6 * t)) - 0.17 * cos(t * 0.98));
      path("M-12 0 C19 -63 53 2 47 114 Q-10 97 -12 0Z", feather, g, 2.8);
      for (let j = 0; j < 8; j++) {
        c.save();
        c.translate(j * 4.6 - 5, 16 + 12 * sin(j * 0.45));
        c.rotate(-0.25 + j * 0.024);
        oval(0, 30, 5.6, 34 - j * 0.5, "#084059", "#7fc4a6", 1);
        path("M0 7L0 62", null, "#d6b056", 1);
        c.restore();
      }
      for (let j = 3; j >= 0; j--)
        for (let k = 0; k <= j; k++) {
          c.save();
          c.translate(12 + (k - j / 2) * 10, j * 10 - 7);
          oval(0, 0, 6, 9, ["#0b3f57", "#0b676c", "#13a898"][k % 3], g, 1.3);
          c.restore();
        }
      c.restore();
    }
    c.restore();
  }
  function line(v, y, size, f, fill = "#fff4cd", spacing = 0) {
    c.save();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = size + "px " + f + ",Georgia";
    c.letterSpacing = spacing + "px";
    const scale = min(1, 552 / c.measureText(v).width);
    c.translate(360, y);
    c.scale(scale, scale);
    c.fillStyle = fill;
    c.fillText(v, 0, 0);
    c.restore();
  }
  function draw(ctx, t, d) {
    c = ctx;
    if (!wall) build();
    c.drawImage(wall, 0, 0);
    let a =
      ramp(0.22, 4.36, t) -
      ramp(8, 10.25, t) * 0.59 +
      ramp(10.6, 13.05, t) * 0.45 -
      ramp(13.64, 15.37, t) * 0.57 +
      ramp(16.2, 19.7, t) * 0.71;
    const sway = sin(t * 0.744);
    let y = 713 + 16 * sin(t * 0.7);
    c.save();
    c.translate(360, y);
    blob(0, -215, 433, "#ffd45c3f");
    for (let j = 0; j < 4; j++) {
      const count = 17 - j * 3,
        len = 1.19 - 0.17 * j;
      for (let i = 0; i < count; i++) {
        let f = (i / (count - 1)) * 2 - 1;
        const bend = sin(t * 2.04 + j * 1.3 + i * 0.62);
        const angle =
          f * (0.31 + 0.93 * a + 0.14 * j) +
          sway * 0.045 +
          bend * 0.022 +
          0.12 * (1 - a) * cos(t * 1.25);
        const z = 1 - 0.21 * (1 - a) * (1 - f * f),
          u = len * z + 0.017 * bend + 0.018 * sin(t * 3.2 + 3 * i);
        c.save();
        c.rotate(angle);
        c.scale(u * (0.85 + 0.11 * cos(t * 1.87 + j + i * 0.66)), u);
        c.drawImage(plumes[j % 2], -50, -430, 101, 435);
        const sh = clip(1 - abs(sin(0.86 * t - i * 0.145 - 0.18 * j)) * 6);
        if (sh > 0.01) {
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = sh * 0.62;
          blob(-12, -388, 34, "#ffe698");
        }
        c.restore();
      }
    }
    c.drawImage(base, -230, 18, 460, 125);
    peacock(t);
    c.restore();
    for (let k = 0; k < 68; k++) {
      let x = 360 + 322 * sin(k * 21.8 + t * 0.087),
        v = (1800 + k * 476 - t * (12 + (k % 15))) % 1260;
      let bright = 0.5 + 0.5 * sin(k * 55 + t * (1.4 + (k % 3)));
      c.globalAlpha = bright * 0.67;
      blob(x, v, 11, "#fbc463a4");
      oval(x, v, bright * 1.85, bright * 1.85, "#ffffee");
      c.globalAlpha = 1;
    }
    const s = [
        [0, 3.15],
        [3.15, 8.45],
        [8.45, 13.56],
        [13.56, 18.32],
        [18.32, 24],
      ].findIndex(([a, b]) => t >= a && t < b),
      i = s < 0 ? 4 : s;
    const enter = [0, 3.15, 8.45, 13.56, 18.32][i],
      exit = [3.15, 8.45, 13.56, 18.32, 24][i],
      q = i === 0 ? 1 : ramp(enter, enter + 0.64, t);
    const rows = [
      ["WITH OUR FAMILIES", d.welcome, d.occasion],
      [
        d.occasion.toUpperCase(),
        d.first + " & " + d.second,
        "request the pleasure of your company",
      ],
      ["SAVE THE DATE", d.date, d.time],
      ["JOIN US AT", d.venue, d.city],
      [d.closing.toUpperCase(), d.first + " & " + d.second, d.date + "  ·  " + d.city],
    ][i];
    c.save();
    c.globalAlpha = q * (i === 4 ? 1 : 1 - ramp(exit - 0.42, exit, t));
    c.translate(0, 25 * (1 - q));
    line(rows[0], 920, 23, "Georgia", "#ebc777", 4.5);
    line(
      rows[1],
      1027,
      i === 1 || i === 4 ? 123 : 76,
      i === 1 || i === 4 ? "FilmScript" : "FilmSerif",
      "#ffedbf",
    );
    line(rows[2], 1117, i === 1 ? 33 : 40, "FilmItalic", "#fff8de");
    c.restore();
    for (let dir of [-1, 1]) {
      c.save();
      c.translate(360, 1182);
      c.scale(dir, 1);
      path("M17 0 Q85 -11 130 0 Q85 11 17 0Z", gold(18, 0, 130, 0));
      c.restore();
    }
    flower(360, 1182, 17, t * 0.13);
  }
  return draw;
}

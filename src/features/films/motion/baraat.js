import { brushes } from "./brushes";
// Haathi • a procession across a long Sanganer textile.
export default function createScene({ Path2D }) {
  const { sin: S, cos: C, PI: P, max: M, min: N, hypot } = Math,
    T = 2 * P;
  const cap = (q) => M(0, N(1, q)),
    smooth = (q) => ((q = cap(q)), q * q * (3 - 2 * q)),
    at = (a, b, t) => smooth((t - a) / (b - a));
  let seed = 5289263;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = Array.from({ length: 880 }, () => Array.from({ length: 6 }, rand));

  const dahlia = new Path2D();
  for (let i = 0; i < 8; i++) {
    const k = (T * i) / 8,
      x = C(k),
      y = S(k);
    dahlia.moveTo(0, 0);
    dahlia.bezierCurveTo(
      0.5 * x - y * 0.49,
      0.5 * y + x * 0.49,
      1.1 * x - y * 0.26,
      1.1 * y + x * 0.26,
      x,
      y,
    );
    dahlia.bezierCurveTo(
      x + y * 0.27,
      y - x * 0.27,
      0.54 * x + y * 0.43,
      0.54 * y - x * 0.43,
      0,
      0,
    );
  }
  return function draw(c, t, d, img) {
    const { path: q, line, dot: o, gradient: G, alpha, text } = brushes(c, Path2D);
    const clay = "#a53628",
      saffron = "#d95227",
      copper = "#a14f22",
      black = "#1f2026",
      pearl = "#fff3cf",
      gold = "#f9cb6b",
      tea = "#efe3bd",
      pink = "#df7370",
      peacock = "#124454",
      indigo = "#153852",
      fir = "#485f40";
    const age = (a, b) => at(a, b, t),
      wave = (a, b) => age(a, a + 0.64) - age(b - 0.55, b);
    c.lineCap = "round";
    c.lineJoin = "round";
    function place(x, y, fn, s = 1, r = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.scale(s, s);
      fn();
      c.restore();
    }
    function bloom(x, y, r, main = gold, center = clay, turn = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(r, r);
      c.fillStyle = main;
      c.fill(dahlia);
      o(0, 0, 0.28, center);
      c.restore();
    }
    function trim(s, w = 8, thread = gold) {
      q(s, null, copper, w + 2);
      q(s, null, thread, w);
      c.save();
      c.setLineDash([0.08, w]);
      q(s, null, pearl, w * 0.46);
      c.restore();
    }
    function pendant(x, y, amt, spin) {
      place(
        x,
        y,
        () => {
          line(0, 0, 0, 25, copper, 1.65);
          o(0, 10, 2.6, pearl, 3, copper, 0.55);
          o(0, 17, 4.5, gold, 5, copper, 1);
          q("M0 19Q-5 20 -6 33Q0 36 6 33Q5 20 0 19Z", clay, copper, 0.7);
          line(-5, 30, 5, 30, gold, 2.15);
          o(0, 33, 2.4, gold);
        },
        amt,
        spin,
      );
    }
    // The block printed sky gives way to the last light over the pink city.
    c.fillStyle = G(0, 0, 0, 966, "#fbedcf", "#f4dfb9", "#e0ad79", "#d8754d");
    c.fillRect(0, 0, 720, 1280);
    const dusk = age(9, 22);
    alpha(0.44 * dusk, () => {
      c.fillStyle = G(0, 0, 0, 656, "#e99586", "#ffd59d", "#ed5727");
      c.fillRect(0, 0, 720, 720);
    });
    const sun = 565 - 445 * age(0, 24),
      Y = 495 + 58 * dusk;
    place(
      sun,
      Y,
      () => {
        for (let i = 0; i < 72; i++) {
          let a = (i * T) / 72;
          line(
            C(a) * 92,
            S(a) * 92,
            C(a) * (96 + 11 * (i % 2)),
            S(a) * (96 + 11 * (i % 2)),
            saffron,
            1.34,
          );
        }
        o(0, 0, 88, "#e9673b", 88, clay, 1.6);
        o(0, 0, 80, null, 80, "#fca656", 1.3);
      },
      1,
      -t * 0.04,
    );
    // Migrating parakeets in staggered flight, including the folded wing.
    for (let j = 0; j < 8; j++) {
      const u = (((t / 10.2 + 0.12 - j * 0.037) % 1) + 1) % 1,
        x = -119 + u * 993,
        y = 371 + 41 * C(j * 1.32) + 68 * S(P * u);
      place(
        x,
        y,
        () => {
          const f = S(10.4 * t + j * 3.5);
          q("M1 0L-45 6L-20 -1L-47 -5L1 -4Z", indigo);
          q("M-2 1 Q-17 " + 27 * f + " -26 " + 35 * f + " Q6 " + 21 * f + " 7 -2Z", peacock);
          o(0, 0, 14, "#588b59", 6);
          o(10, -4, 6, fir);
          o(12, -5, 1.5, pearl);
          q("M15 -5q7 1 4 6l-5 -2z", clay);
        },
        0.47 + 0.21 * S(j),
        0.09 * S(t * 3 + j),
      );
    }
    c.fillStyle = G(0, 856, 0, 1275, "#d89470", "#eab98a", "#edc499");
    c.fillRect(0, 833, 720, 471);
    const road = (x) => 82 * x + 23 * S(x * 0.8),
      r = road(t);
    const skyW = 1581,
      skyL = -853 * age(-11, 34) + 85 - 5 * t;
    c.drawImage(img["baraat-rajasthan.webp"], N(0, M(720 - skyW, skyL)), 306, skyW, 632);
    for (let j = 0; j < 6; j++) {
      const Y = 940 + j * 38;
      line(0, Y, 720, Y, "#ad4b3866", 1.8);
      for (let k = 0; k < 11; k++) {
        const x = ((((k * 96 + j * 37 - r * (0.59 + 0.092 * j)) % 1056) + 1056) % 1056) - 133;
        line(x, Y, x - 16, Y + 36, "#ad4b3855", 1.47);
        o(x + 32, Y + 18, 6, "#ffdea375", 2);
      }
    }
    // Gold chhatri and its individually swinging pendants.
    function canopy() {
      line(0, 12, 0, -179, copper, 8);
      line(-1, 12, -1, -182, gold, 3.7);
      const g = G(-152, -150, 141, -209, indigo, peacock, "#397174", indigo);
      const rim =
        "M-152 -135 Q-143 -191 -50 -203 Q-14 -207 0 -224 Q14 -207 50 -203 Q143 -191 152 -135";
      q(rim + "Z", g, indigo, 3.1);
      for (let j = -3; j <= 3; j++) {
        const end = 38 * j;
        q("M" + j * 4 + " -212 Q" + j * 33 + " -182 " + end + " -135", null, gold, 1.7);
      }
      for (let j = -3; j <= 3; j++) bloom(38 * j, -157, 11, j % 2 ? gold : pink, pearl, 0.4 * j);
      for (let j = -2; j <= 2; j++) bloom(j * 28, -185, 7.5, pearl, saffron);
      for (let j = 0; j < 8; j++) {
        let x = j * 38 - 152;
        q("M" + x + " -135q19 29 38 0Z", clay, copper, 1.25);
        trim("M" + x + " -135q19 29 38 0", 3.55);
      }
      trim("M-152 -135L152 -135", 7.84);
      for (let j = 0; j < 9; j++)
        pendant(j * 38 - 152, -134, 0.78, 0.24 * S(4.2 * t + j / 2) + 0.14);
      q("M-13 -213Q0 -251 13 -213Z", gold, copper, 1.3);
      o(0, -225, 6, saffron, 6, copper);
      o(0, -234, 3, pearl);
    }
    function guest(bride) {
      const dir = bride ? 1 : -1;
      c.save();
      c.translate(dir * -43, -8);
      c.scale(dir, 1);
      const h = bride ? 6 : 0;
      c.translate(0, h);
      q("M-34 1 Q-41 -59 -16 -68 L12 -68 Q36 -64 39 -2Z", bride ? clay : pearl, copper);
      for (let j = -1; j <= 1; j++)
        for (let k = 0; k < 3; k++) bloom(j * 15, -52 + k * 14, 5, bride ? gold : copper);
      q("M-16 -69q19 42 38 1", null, gold, 5);
      const offer = wave(3.6, 12.3) + age(17.5, 19);
      c.save();
      c.translate(-23, -46);
      c.rotate(-offer * (bride ? 0.13 : 0.48));
      c.translate(23, 46);
      if (!bride) {
        q("M43 -22Q46 -32 53 -41", null, fir, 2);
        o(42, -36, 6, fir, 3.2, null, 1, 0.9);
        o(52, -32, 6, fir, 3.2, null, 1, -0.5);
        bloom(53, -41, 9, "#ad1823", gold);
        bloom(53, -41, 5.4, pink, clay, 0.3);
      }
      q("M-23 -46q4 30 68 20", null, copper, 17);
      q("M-23 -46q4 30 68 20", null, bride ? saffron : pearl, 14);
      o(43, -26, 11, "#efab73", 6, copper, 1);
      for (let i = 0; i < 4; i++) line(25 + i * 3, -33, 25 + i * 3, -19, i % 2 ? gold : clay, 2.48);
      c.restore();
      c.save();
      c.translate(0, -84);
      c.rotate(0.076 * S(2.6 * t + dir) + dir * 0.022 + 0.11 * offer);
      o(-2, -1, 23, black, 22);
      q("M-11 24L-11 1Q4 0 15 -16L19 -3L23 3L19 5Q21 19 10 17L8 19Z", "#ffd59d", copper, 1.2);
      q("M5 -3q7 -4 13 0Q11 1 5 -3Z", pearl, black, 1);
      o(14, -3, 1.8, black);
      line(14, 8, 18, 8, clay, 1.84);
      if (bride) {
        q("M8 -20Q-25 -35 -32 -7L-48 80L-29 80Q-10 21 -14 2Q-14 -14 8 -20Z", clay, copper);
        trim("M7 -20Q-18 -13 -16 5L-29 75", 5.74);
        o(8, -14, 3, gold);
        o(-7, 7, 4, gold, 7, copper);
        o(16, 9, 6, null, 6, copper, 1.22);
        o(16, -8, 1.55, clay);
      } else {
        q("M-8 1Q11 18 20 10Q14 25 -3 15Z", black);
        q("M-28 3Q-38 -27 -7 -35Q22 -36 22 -14Q4 -16 -28 3Z", saffron, clay, 1.8);
        q("M-29 0Q0 -24 21 -18M-31 -9Q-2 -34 18 -22", null, gold, 2.5);
        o(13, -22, 4, peacock, 5, pearl, 1.2);
      }
      c.restore();
      c.restore();
    }
    // Four phase-offset legs. During stance an ankle travels at ground speed.
    const settle = age(0, 4.06),
      final = age(19, 24),
      cx = 117 + 182 * settle + 76 * final;
    const scale = 1.22 - 0.25 * settle + 0.12 * final;
    const phase = r / 163,
      bob = S(phase * T * 2),
      step = S(phase * T);
    o(cx, 1080, 236 * scale, "#82361c48", 20);
    c.save();
    c.translate(cx, 1084);
    c.scale(scale, scale);
    const soot = "#222f39",
      skin = G(-160, -310, 158, -151, "#6b7e83", "#44515e", "#6b7d80", "#43475a");
    function leg(front, far) {
      const offset = (front ? 0.24 : 0) + (far ? 0.5 : 0),
        f = (phase + offset) % 1,
        up = cap((f - 0.58) / 0.42),
        sw = S(P * up),
        x = front ? 94 : -93;
      const X = x + (far ? 18 : -18) + 163 * (0.29 - f + smooth(up)),
        Y = -10 - sw * 31 - (far ? 10 : 0),
        k = x * 0.55 + X * 0.45 + (front ? 1 : -1) * (4 + 17 * sw);
      const col = far ? soot : skin;
      const shape =
        "M" +
        (x - 37) +
        " -194 Q" +
        (k - 24) +
        " -108 " +
        (X - 25) +
        " " +
        Y +
        " Q" +
        X +
        " " +
        (Y + 9) +
        " " +
        (X + 32) +
        " " +
        Y +
        "Q" +
        (X + 39) +
        " " +
        (Y - 6) +
        " " +
        (X + 25) +
        " " +
        (Y - 26) +
        "Q" +
        (k + 24) +
        " -91 " +
        (x + 37) +
        " -194Z";
      q(shape, col, soot, 2.16);
      for (let j = 0; j < 4; j++) o(X + 24 - j * 11, Y - 4 + j * 0.45, 4.2, "#bdb3a4", 5.5);
      trim("M" + (X - 22) + " " + (Y - 31) + "q23 9 46 0", 6);
      for (let j = 0; j < 4; j++) o(X - 16 + j * 11, Y - 24, 3.64, gold, 5, copper, 0.62);
    }
    leg(0, 1);
    leg(1, 1);
    q("M-153 -270Q-202 -257 -197 -166 T" + (-230 + 25 * step) + " -85", null, soot, 7.4);
    q("M" + (-230 + 25 * step) + " -85q-14 2 -24 31q28 -9 24 -31Z", soot);
    leg(0, 0);
    leg(1, 0);
    c.translate(0, 4 * bob);
    q(
      "M-161 -187 C-214 -259 -153 -351 -50 -347Q62 -344 122 -295Q171 -244 116 -153Q94 -130 61 -148 Q-49 -110 -129 -149Z",
      skin,
      soot,
      2,
    );
    q("M-150 -213Q-147 -155 -109 -140L-79 -139L75 -148L118 -215Z", skin);
    c.save();
    c.translate(-21, -344);
    c.rotate(0.026 * step);
    canopy();
    guest(true);
    guest(false);
    q("M-94 -18Q0 -28 94 -18L109 14H-109Z", saffron, copper, 2);
    for (let j = -4; j <= 4; j++) bloom(j * 21, -6, 8, pearl, indigo);
    trim("M-104 10L103 10", 11);
    trim("M-93 -21Q0 -29 93 -21", 6);
    c.restore();
    // Brocade jhool. The block printed medallion is sewn into the moving cloth.
    c.save();
    c.translate(-24, -324);
    c.rotate(0.021 * S(t * 3));
    const blanket = "M-108 -6 Q-101 73 -142 152Q-12 208 122 154Q84 56 94 -6Z";
    q(blanket, indigo, copper, 3);
    trim(blanket, 11);
    q("M-92 12H80Q74 70 104 143Q-13 189 -124 141Q-91 77 -92 12Z", clay, gold, 3.4);
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 5; k++) {
        let x = -84 + 25 * j,
          y = 29 + 24 * k;
        if (hypot(x + 10, y - 83) < 51) continue;
        bloom(x, y, k % 2 ? 7 : 8, k % 2 ? pink : pearl, gold, 0.2 * j);
      }
    o(-8, 83, 54, gold, 56, copper, 2);
    o(-8, 83, 49, peacock, 51, pearl, 2);
    for (let j = 0; j < 16; j++) {
      let a = (T * j) / 16;
      bloom(-8 + 38 * C(a), 83 + 39 * S(a), 7, pearl, saffron, a);
    }
    bloom(-8, 83, 31, pink, gold);
    bloom(-8, 83, 18, gold, clay, 0.33);
    for (let j = 0; j <= 15; j++) {
      const u = j / 15;
      pendant(-141 + u * 261, 153 + 104 * u * (1 - u), 0.86, 0.16 + 0.26 * S(3.17 * t + j * 0.43));
    }
    c.restore();
    // Head and prehensile trunk. Turning the base of each segment carries
    // the remaining length and curls the tip back over the tusk.
    c.save();
    c.translate(144, -267 + 4 * S(phase * T));
    c.rotate(0.05 * C(phase * T));
    const curl = 0.17 + 0.66 * wave(0.9, 6.8) + 0.85 * wave(14, 18) + 0.69 * age(20, 23);
    const coords = [[55, 12]];
    for (let j = 0; j < 27; j++) {
      const [x, y] = coords[j],
        f = j / 26,
        angle =
          0.52 -
          0.27 * S(P * f) +
          0.29 * step +
          (0.87 + curl * 2.95) * f * f +
          0.79 * curl * S(P * f);
      coords.push([x + 9.8 * S(angle), y + 9.8 * C(angle)]);
    }
    for (let layer = 0; layer < 2; layer++)
      for (let j = 0; j < 27; j++)
        line(...coords[j], ...coords[j + 1], layer ? skin : soot, 60 - 1.72 * j - 3 * layer);
    for (let j = 2; j < 27; j += 2) {
      const [x, y] = coords[j],
        [u, v] = coords[j + 1],
        r = (30 - 0.85 * j) / 12;
      o(x, y, 1.68, pink);
      line(
        x - (v - y) * r * 0.62,
        y + (u - x) * r * 0.62,
        x - (v - y) * r * 0.3,
        y + (u - x) * r * 0.3,
        gold,
        1.92,
      );
    }
    q("M-68 -31 Q-57 -90 2 -70Q73 -88 83 -4L55 40Q39 61 -36 48L-73 4Z", skin, soot, 2);
    q("M34 31 Q86 65 145 29 Q128 67 47 62Z", pearl, copper, 1.58);
    q("M33 34 L48 26L67 55L50 66Z", gold, copper, 2.15);
    q("M5 -29Q34 -41 54 -26M9 -34Q35 -48 51 -33M23 11 Q35 16 44 6", null, "#233344ab", 1.6);
    for (let j = 0; j < 8; j++) {
      o(7 + 3 * j, 9 + j * 2.65, 1.85, pink);
      o(6 + 3 * j, 14 + j * 2.65, 1.15, pearl);
    }
    q("M18 -4Q33 -16 43 -6Q32 10 18 -4Z", pearl, soot, 2.8);
    o(33, -5, 5, black);
    o(35, -7, 1.7, pearl);
    trim("M-38 -44Q-19 -78 24 -71Q62 -65 73 -20", 13, clay);
    for (let j = 0; j < 5; j++) bloom(4 + 15 * j, -68 + 2.5 * j * j, 7, gold, clay);
    trim("M51 -44Q67 14 36 25", 5, gold);
    o(35, 24, 5, pink, 6, gold, 2);
    c.save();
    c.translate(-10, -39);
    c.rotate(0.104 * S(t * 2.6));
    q("M4 -4Q-67 -49 -97 10 Q-105 57 -34 98Q-11 65 4 -4Z", skin, soot, 2);
    q("M-8 7Q-65 -25 -80 16 Q-73 53 -39 77Q-9 56 -8 7Z", "#db9685", gold, 1.85);
    trim("M-3 3Q-77 -36 -88 16Q-76 64 -39 85", 4.1);
    bloom(-42, 31, 21, clay, gold);
    bloom(-42, 31, 11, pearl, peacock, 0.38);
    c.restore();
    c.restore();
    c.restore();
    // Borders of a woodblock print book, complete with the serrated floral hem.
    c.fillStyle = peacock;
    c.fillRect(0, 1157, 720, 123);
    for (let j = 0; j < 12; j++) {
      const x = ((((j * 79 - r * 0.38) % 948) + 948) % 948) - 114;
      q("M" + x + " 1194q22 66 79 0", null, gold, 2.2);
      bloom(x, 1195, 21, j % 2 ? pink : gold, peacock);
      bloom(x + 37, 1227, 10, tea, clay);
    }
    for (let y of [1156, 1166, 1250, 1261]) line(0, y, 720, y, gold, y % 2 ? 4 : 2.54);
    for (let side of [-1, 1]) {
      const x = 360 + 318 * side;
      for (let j = 0; j < 3; j++)
        line(x + side * j * 8, 0, x + side * j * 8, 118, clay, j === 1 ? 3 : 1);
      bloom(x, 117, 23, clay, gold, t * 0.16);
      bloom(x, 117, 13, pink, pearl, -t * 0.32);
      pendant(x, 139, 0.82, 0.12 * step);
    }
    for (let j = 0; j < 94; j++) {
      let [a, b, h, f] = noise[j],
        g = (b + t * (0.087 + 0.063 * h)) % 1;
      let y = 68 + g * 1039,
        x = -29 + a * 820 - g * 155 + 26 * S(f * 70 + t * 2);
      if (x > 80 && x < 640 && y < 422) continue;
      alpha((0.25 + 0.74 * age(16, 20)) * (1 - at(0.82, 1, g)), () =>
        o(x, y, 5 + h * 4, j % 2 ? clay : gold, 3, null, 1, t * 2.7 + j),
      );
    }
    function phrase(a, b, fn) {
      alpha(wave(a, b), () => {
        c.translate(0, 27 * (1 - age(a, a + 0.82)));
        fn();
      });
    }
    text(
      d.occasion.toUpperCase() + "  •  " + d.city.toUpperCase(),
      360,
      90,
      21,
      "Arial",
      clay,
      535,
      5.2,
    );
    phrase(-0.8, 3.6, () => {
      text(d.welcomeTop, 360, 199, 77, "FilmItalic", indigo);
      text(d.welcomeBottom, 360, 300, 110, "FilmSerif", clay, 592);
    });
    phrase(3.52, 9.31, () => {
      text(d.first, 360, 176, 101, "FilmCinzel", indigo, 544);
      text("&", 360, 251, 52, "FilmItalic", clay);
      line(210, 252, 319, 252, clay, 1.5);
      line(401, 252, 510, 252, clay, 1.5);
      text(d.second, 360, 319, 91, "FilmCinzel", indigo, 526);
    });
    phrase(9.15, 14.52, () => {
      text("Join the procession", 360, 186, 55, "FilmItalic", clay);
      text(d.date, 360, 269, 83, "FilmSerif", indigo, 585);
      text(d.time, 360, 341, 39, "FilmCinzel", clay);
    });
    phrase(14.42, 19.3, () => {
      text("Through the gates of", 360, 190, 51, "FilmItalic", clay);
      text(d.venue, 360, 274, 62, "FilmCinzel", indigo, 615);
      text(d.city, 360, 344, 39, "FilmItalic", clay);
    });
    phrase(19.21, 25, () => {
      text(d.closingTop, 360, 185, 79, "FilmSerif", indigo);
      text(d.closingBottom, 360, 258, 66, "FilmItalic", clay);
      text(d.first + " & " + d.second, 360, 326, 30, "FilmCinzel", indigo, 552, 1.3);
    });
  };
}

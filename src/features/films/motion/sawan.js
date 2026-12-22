import { brushes } from "./brushes";
// Saawan • August rain in the Western Ghats.
export default function createScene({ Path2D, createCanvas }) {
  const { sin: S, cos: C, PI: P, max: M, min: N, abs: A, pow } = Math,
    T = 2 * P;
  const cap = (q) => M(0, N(1, q)),
    smooth = (q) => ((q = cap(q)), q * q * (3 - 2 * q)),
    at = (a, b, t) => smooth((t - a) / (b - a)),
    mix = (a, b, n) => a + (b - a) * n;
  let seed = 5289263;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = Array.from({ length: 880 }, () => Array.from({ length: 6 }, rand));

  let actors;
  return function draw(c, t, d, img) {
    const { dot, glow, alpha, text } = brushes(c, Path2D);
    const gold = "#fed58f",
      cream = "#fff5dc",
      mint = "#b4f2dc";
    c.lineCap = c.lineJoin = "round";
    c.drawImage(img["sawan-forest.webp"], 0, 0, 720, 1280);
    const move = (a, b) => at(a, b, t),
      show = (a, b) => move(a, a + 0.72) - move(b - 0.76, b);
    const arrive = move(1.6, 5.95),
      lift = move(0.02, 2.19),
      fold = move(0.92, 2.8),
      embrace = move(8, 11.9),
      bloom = move(14, 21.75);
    const close = move(18.5, 21),
      breathe = S(2.25 * t),
      wind = S(1.73 * t);
    glow(355, 647, 328, "#93fff1", 0.29 + 0.1 * C(t * 0.73));
    glow(351, 723, 202, "#ffc760", 0.26 * bloom);
    const flash = pow(M(0, C(0.94 * t - 0.9)), 101);
    glow(290, 370, 680, "#abfbff", 0.125 * flash * (0.76 + 0.24 * C(31 * t)) * (1 - bloom));
    for (const [x, y] of [
      [93, 721],
      [608, 714],
      [240, 745],
      [477, 749],
    ]) {
      glow(x, y, 70, "#ffc257", 0.4 + 0.13 * S(x + t * 7));
      dot(x, y, 2.9, "#fffaaf", 5 + 0.7 * S(x + t * 9));
    }
    const left = 256 + 43 * lift + 10 * embrace + 7 * close,
      right = 621 - 188 * arrive - 13 * embrace - 5 * close;
    const pole = 334 + 19 * lift + 10 * embrace,
      handle = 763 - 70 * lift + 8 * S(1.19 * t) + 27 * close;
    const tipY = handle - 271,
      halfWidth = 212 * fold + 17;
    function rain(first, last, front) {
      c.lineWidth = front ? 1.33 : 0.75;
      c.strokeStyle = front ? "#d5eff933" : "#baf1f538";
      c.beginPath();
      for (let i = first; i < last; i++) {
        const [a, b, f, j] = noise[i];
        let y = ((b + t * (0.72 + 0.57 * f) * (0.87 + 0.45 * front)) % 1) * 1140,
          x = a * 837 - y * 0.088 + 10 * wind;
        if (!front && y < 470 && x > 80 && x < 620) continue;
        if (!front && y > tipY + 34 && y < 919 && A(x - pole) < halfWidth * (0.92 + 0.23 * fold))
          continue;
        let r = (9 + j * 24) * (front ? 1.4 : 1);
        c.moveTo(x, y);
        c.lineTo(x - r * 0.088, y + r);
      }
      c.stroke();
    }
    rain(0, 520, 0);
    for (let j = 0; j < 54; j++) {
      const [a, b, f, k] = noise[j + 173],
        x = 720 * a + 41 * S(t * f + 13 * j),
        y = 835 - 371 * b + 29 * C(k * t + j),
        size = f * 2.8,
        h = (1 + S(3.62 * t + 29 * b)) * 0.32;
      glow(x, y, 15 + 22 * k, "#bdffb2", h * 0.55);
      alpha(h, () => dot(x, y, size, "#fffea6"));
    }
    if (!actors) {
      actors = createCanvas();
      actors.width = 720;
      actors.height = 962;
    }
    const a = actors.getContext("2d"),
      { path: Q, line: L, dot: D, gradient: H, glow: shine } = brushes(a, Path2D);
    a.clearRect(0, 0, 720, 962);
    a.lineCap = a.lineJoin = "round";
    const shadow = "#071b24",
      deep = "#082830",
      hem = "#ffaf59",
      face = "#331e26";
    const w = 0.017 * wind + 0.055 * (1 - embrace) - 0.01 * close;
    const X = pole + 267 * S(w),
      Y = handle - 267 * C(w);
    if (fold > 0) shine(X, Y + 92, 304, "#ffbf72", 0.23 * fold);
    const tilt = 0.28 * (1 - lift) + w;
    a.save();
    a.translate(pole, handle);
    a.rotate(tilt);
    L(0, -283, 0, 44, "#241410", 6);
    L(-1, -283, -1, 44, hem, 1.28);
    Q("M0 40C0 69 -23 66 -22 47", null, "#1c1418", 7);
    Q("M0 40C0 69 -23 66 -22 47", null, hem, 1.67);
    a.restore();
    function limb(x, y, X, Y, width, pigment, lit) {
      L(x, y, X, Y, lit, width + 2.1);
      L(x, y, X, Y, pigment, width);
    }
    function person(girl) {
      const x = girl ? right : left,
        side = girl ? -1 : 1;
      const travel = girl ? 641 - right : left - 256,
        step = (travel / 87) * T;
      const swing = girl ? show(1.55, 6.18) + 0.23 * show(8, 12) : 0.38 * show(0.4, 3.07);
      const head =
        (girl ? 653 : 622) +
        2.5 * S(t * 2.3 + side) +
        5 * swing * C(step * 2) +
        close * (girl ? -3 : 11);
      const neckX = x + side * (4 + 7 * embrace + 8 * close + 1.5 * breathe);
      const hip = girl ? 759 : 746,
        hipX = x + 3 * C(step);
      for (const k of [-1, 1]) {
        const stance = S(step) * swing * side * k;
        const X = x + k * 13 + 25 * stance,
          yy = 913 - 22 * M(0, k * C(step)) * swing;
        const K = (x + X) / 2 + side * (7 + 14 * swing * M(0, k * C(step)));
        limb(hipX + k * 10, hip - 1, K, 835, girl ? 18 : 24, deep, shadow);
        limb(K, 835, X, yy - 8, 17, shadow, shadow);
        L(X, yy - 2, X + 14 * side, yy, shadow, 11);
      }
      if (girl) {
        const dx = 98 + 48 * swing + 12 * wind;
        Q(
          "M" +
            (x - 24) +
            " 742Q" +
            (x - 39) +
            " 836 " +
            (x - 68) +
            " 906Q" +
            x +
            " 929 " +
            (x + dx) +
            " 904Q" +
            (x + 50) +
            " 872 " +
            (x + 22) +
            " 747Z",
          H(
            x - 65,
            870,
            x + dx,
            810,
            "#260f1b",
            "#771f26",
            "#e75935",
            "#8c2832",
            "#4e1324",
            "#df5833",
          ),
          "#ffcc78",
          2,
        );
        for (let i = 0; i < 12; i++) {
          const z = i / 11,
            Y = 907 + 11 * S(P * z);
          const sx = x - 21 + 43 * z,
            end = x - 67 + z * (dx + 66);
          Q(
            "M" + sx + " 749Q" + (sx * 0.8 + end * 0.2 + 7 * wind) + " 828 " + end + " " + Y,
            null,
            i % 2 ? "#ffae5155" : "#150a2177",
            i % 2 ? 1.4 : 5,
          );
        }
        for (const [j, r] of [
          [0, 4],
          [9, 1.5],
          [14, 2.7],
        ])
          Q(
            "M" +
              (x - 65 + j * 0.29) +
              " " +
              (902 - j) +
              "Q" +
              x +
              " " +
              (923 - j) +
              " " +
              (x + dx - j) +
              " " +
              (900 - j),
            null,
            hem,
            r,
          );
      }
      const pigment = girl
        ? H(x - 35, 720, x + 24, 705, "#2e1019", "#831e26", "#e35532")
        : H(x - 48, 718, x + 38, 715, "#164149", shadow, "#07141f", "#1d3b3f");
      Q(
        "M" +
          (neckX - 9) +
          " " +
          (head + 23) +
          "Q" +
          (x - 45) +
          " " +
          (head + 28) +
          " " +
          (hipX - 26) +
          " " +
          hip +
          "L" +
          (hipX - (girl ? 26 : 54)) +
          " " +
          (girl ? 761 : 835) +
          "Q" +
          x +
          " " +
          (girl ? 776 : 852) +
          " " +
          (x + (girl ? 26 : 44)) +
          " " +
          (girl ? 761 : 832) +
          "L" +
          (x + 28) +
          " " +
          hip +
          "Q" +
          (x + 48) +
          " " +
          (head + 25) +
          " " +
          (neckX + 9) +
          " " +
          (head + 21) +
          "Z",
        pigment,
        girl ? gold : "#78a49b",
        1.4,
      );
      if (!girl) {
        const ex = x - 34,
          ey = 720 + 6 * breathe;
        limb(x - 18, head + 49, ex, ey, 23, deep, shadow);
        limb(ex, ey, pole, handle, 17, deep, shadow);
        D(pole, handle, 9, face, 10, hem, 1.2);
        for (let k = 0; k < 4; k++)
          L(pole - 5, handle - 6 + k * 4, pole + 5, handle - 7 + k * 4, "#c88150", 1.2);
      } else {
        const ay = 729 + breathe * 5;
        limb(x + 20, head + 45, x + 39, ay, 16, "#9f2929", face);
        limb(x + 39, ay, x + 19, 787, 11, face, hem);
        for (let j = 0; j < 4; j++) L(x + 16 + j, 780 - 4 * j, x + 28 + j, 784 - 4 * j, gold, 2.6);
      }
      const reach = move(4.95, 7.14),
        hold = move(13.7, 16.3);
      const tx = mix(x + 27 * side, 371 + 8 * S(1.41 * t), reach),
        ty = mix(789 + 12 * swing, 763 - 28 * embrace - 48 * hold + 6 * breathe, reach);
      const ex = (x + tx) / 2 + side * 4,
        ey = (head + 42 + ty) / 2 + 13 + 29 * hold;
      limb(x + side * 22, head + 50, ex, ey, girl ? 15 : 20, girl ? "#922d24" : shadow, shadow);
      limb(ex, ey, tx, ty, girl ? 10 : 16, girl ? face : deep, girl ? hem : "#1a393a");
      D(tx, ty, 8, face, 7, hem, 1);
      if (girl) {
        for (let j = 0; j < 3; j++)
          D(
            mix(tx, ex, 0.29 + j * 0.074),
            mix(ty, ey, 0.29 + j * 0.074),
            6,
            hem,
            1.9,
            null,
            1,
            -0.9,
          );
      }
      if (!girl) {
        Q("M" + (neckX - 13) + " " + (head + 28) + "q13 16 24 1", null, "#c77642", 1.56);
        for (let i = 0; i < 6; i++) D(neckX + 4, head + 45 + i * 11, 1.4, gold);
      }
      L(neckX, head + 8, neckX, head + 29, face, 19);
      a.save();
      a.translate(neckX, head);
      a.scale(side, 1);
      a.rotate(
        (girl ? -0.14 : 0.12) +
          0.18 * C(t * 0.94 + side) * (0.48 + 0.38 * embrace) +
          (girl ? 0.05 : -0.08) * close,
      );
      Q(
        "M-22 7 C-37 -28 5 -42 19 -20 Q22 -15 22 -7 L28 1 L23 3 Q23 10 19 17 Q16 21 5 19 L3 34 L-14 31Z",
        face,
        hem,
        1.1,
      );
      Q(
        "M-23 13Q-35 -3 -25 -22Q-9 -40 14 -30Q25 -32 27 -21L17 -14Q4 -13 1 -2Q-8 -6 -6 10Q-17 15 -17 25Z",
        shadow,
      );
      if (girl) {
        D(-23, -3, 19, shadow, 19);
        for (let j = 0; j < 11; j++)
          D(-22 + 17 * C(0.22 * j + 2.05), -3 + 17 * S(0.22 * j + 2.05), 3.5, "#f0d895");
        D(-4, 8, 3, gold);
        D(-4, 15, 3, gold, 5);
        const ribbon = 92 + 21 * wind + 50 * swing;
        Q(
          "M-15 -23 Q-48 -31 -49 11Q-57 129 " +
            (-ribbon - 16) +
            " 236 Q-92 240 -45 224Q-15 121 -15 -23Z",
          H(-17, -16, -96, 162, "#8a182acc", "#e05023e0", "#711828cc"),
          gold,
          2,
        );
        for (let i = 0; i < 31; i++) {
          D(-31 - i - 0.044 * i * i - 0.00151 * i * i * (ribbon - 92), i * 7 + 1, 1.2, gold);
        }
      } else {
        Q("M5 5 Q10 21 22 9 L18 19 Q9 28 -2 15 L-6 0Z", shadow);
        L(3, 13, 12, 16, shadow, 3);
      }
      a.restore();
    }
    person(false);
    person(true);
    // Decagon umbrella. Each rib lifts around the ferrule. The scallops are
    // projected from the underside, then the wet scarlet silk covers the front.
    a.save();
    a.translate(pole, handle);
    a.rotate(tilt);
    a.translate(0, -267);
    const angle = 0.116 + 1.164 * fold + 0.017 * fold * S(t * 2.75);
    const R = 230 * S(angle),
      base = 225 * C(angle),
      h = 29 * fold;
    D(0, base - 1, R, "#55131c", M(0.3, h));
    const point = (k) => [R * S((k * P) / 6), base + h * C((k * P) / 6)];
    for (let j = -3; j < 3; j++) {
      const [u, v] = point(j),
        [z, l] = point(j + 1);
      const panel =
        "M0 0 Q" +
        u * 0.77 +
        " " +
        v * 0.2 +
        " " +
        u +
        " " +
        v +
        " Q" +
        (u + z) / 2 +
        " " +
        ((v + l) / 2 - 20 * fold) +
        " " +
        z +
        " " +
        l +
        "Q" +
        z * 0.77 +
        " " +
        l * 0.2 +
        " 0 0";
      Q(panel, H(u, 0, z, 0, "#8a151b", j < 0 ? "#eb4a26" : "#ffa43f", "#af1e1d"), "#ffb74c", 1.4);
      D(u, v, 3.3, gold);
    }
    L(0, -11, 0, 0, hem, 4.2);
    D(0, -6, 4.6, gold);
    a.restore();
    c.drawImage(actors, 0, 0);
    for (let j = 0; j < 308; j += 3) {
      const sway = (2 + (14 * j) / 308) * (S(j * 0.61 + t * 4.43) * 0.61 + S(j * 0.14 - t * 2.9));
      c.globalAlpha = 0.65 * (1 - j / 311);
      c.drawImage(
        actors,
        0,
        911 - j * 1.53 + 3 * S(j * 0.52 + t * 3.1),
        720,
        5,
        sway,
        917 + j,
        720,
        3.1,
      );
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 111; j++) {
      const [x, y, z, v] = noise[j],
        f = (t * (0.76 + z * 0.72) + v) % 1;
      alpha((1 - f) * 0.48, () =>
        dot(x * 720, 929 + 292 * y, 2 + 41 * f * z, null, 1 + 9 * f * z, cream, 1.1),
      );
    }
    rain(520, 623, 1);
    // The last cloud of fireflies spells out the contour of a heart.
    for (let j = 0; j < 138; j++) {
      const [a, b, k, r, p] = noise[j + 310],
        h = (j * T) / 138 + 0.12 * t;
      const form = move(14 + r * 4, 18 + r * 3),
        x = 360 + 172 * S(h) ** 3,
        y = 307 - 7.4 * (13 * C(h) - 5 * C(h * 2) - 2 * C(h * 3) - C(h * 4));
      const X = mix(860 * a - 70 + 28 * C(t + r * 67), x, form) + 9 * S(3 * t + 78 * k),
        Y = mix(973 - 497 * b + 30 * S(0.9 * t + 47 * r), y, form) + 7 * C(2.55 * t + 39 * b);
      const light = (0.51 + 0.47 * S(t * (2 + p) + 91 * r)) * (0.18 + 0.82 * move(10, 17));
      glow(X, Y, 16, "#ffbf53", light * 0.65);
      alpha(light, () => dot(X, Y, 1.6 + 2 * a, "#fff2a1"));
    }
    c.save();
    c.shadowBlur = 14;
    c.shadowColor = "#001e28";
    const f = (a, b, f) =>
      alpha(show(a, b), () => {
        c.translate(0, 18 * (1 - move(a, a + 1.5)));
        f();
      });
    f(-0.7, 3.64, () => {
      text(d.welcomeTop, 360, 209, 88, "FilmItalic", cream);
      text(d.welcomeBottom, 360, 301, 96, "FilmItalic", mint);
    });
    f(3.5, 8.98, () => {
      text("A MONSOON " + d.occasion.toUpperCase(), 360, 123, 21, "Arial", gold, 533, 5.35);
      text(d.first, 325, 227, 153, "FilmScript", cream, 486);
      text("&", 257, 318, 50, "FilmItalic", gold);
      text(d.second, 432, 335, 129, "FilmScript", cream, 407);
    });
    f(8.83, 13.35, () => {
      text("SAVE THE DATE", 360, 151, 21, "Arial", mint, 448, 6);
      text(d.date, 360, 242, 71, "FilmSerif", cream, 550);
      text(d.time, 360, 322, 44, "FilmItalic", gold);
    });
    f(13.12, 18.61, () => {
      text("MEET US AT", 360, 136, 20, "Arial", mint, 480, 7);
      text(d.venue, 360, 220, 72, "FilmSerif", cream);
      text(d.city, 360, 291, 51, "FilmItalic", gold);
    });
    f(18.44, 25.72, () => {
      text(d.closingTop, 360, 84, 52, "FilmItalic", mint);
      text(d.closingBottom, 360, 154, 86, "FilmScript", cream);
      text(d.first + "  &  " + d.second, 360, 308, 34, "FilmItalic", gold, 293);
    });
    c.restore();
  };
}

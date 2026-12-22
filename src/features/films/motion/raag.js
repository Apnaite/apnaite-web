import { brushes } from "./brushes";
// Raag • A clockwork Kathak figurine in an enamel theatre.
export default function createScene({ Path2D }) {
  const { sin: S, cos: C, PI: P, max: M, min: N, sqrt, atan2, abs: A, pow } = Math,
    T = 2 * P;
  const cap = (q) => M(0, N(1, q)),
    smooth = (q) => ((q = cap(q)), q * q * (3 - 2 * q)),
    at = (a, b, t) => smooth((t - a) / (b - a)),
    mix = (a, b, n) => a + (b - a) * n;
  let seed = 5289263;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = Array.from({ length: 880 }, () => Array.from({ length: 6 }, rand));

  const leaf = new Path2D("M0 -1C.59 -.44 .51 -.14 0 0C-.51 -.14 -.59 -.44 0 -1Z");
  const ruby = "#8f1328",
    cream = "#ffefcb",
    brown = "#6a260d",
    dark = "#290f1e",
    brass = "#b86d27",
    gold = "#f9c672",
    white = "#ffffeb",
    teal = "#082733";
  return function draw(c, t, d, img) {
    const { path: p, ink, line, dot: o, gradient: G, glow, alpha, text } = brushes(c, Path2D);
    const atT = (a, b) => at(a, b, t),
      lift = atT(0.94, 4.47) - atT(21.4, 23.81),
      rise = atT(3.31, 5.13) - atT(20.26, 21.84);
    const interval = (a, b) => atT(a, a + 0.45) - atT(b - 0.48, b);
    c.lineJoin = c.lineCap = "round";
    c.drawImage(img["raag-stage.webp"], 0, 0, 720, 1280);
    const glint = (x, y, r, col = white) => {
      glow(x, y, r * 2.3, "#ffdf91", 0.38);
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      p("M0 -1Q.05 -.06 .68 0Q.06 .08 0 1Q-.08 .06 -.68 0Q-.05 -.06 0 -1", col);
      c.restore();
    };
    function local(x, y, z, k, f) {
      c.save();
      c.translate(x, y);
      c.rotate(z);
      c.scale(k, k);
      f();
      c.restore();
    }
    function metal(x, w) {
      return G(
        x,
        2,
        x + w,
        0,
        "#833311",
        "#dd892c",
        "#fff4a6",
        "#ad531c",
        "#f9c65e",
        "#fee78b",
        "#a74715",
        "#ffde8d",
        "#803418",
      );
    }
    function gem(x, y, r, col = white) {
      o(x, y, r * 1.36, brass, r * 1.38, brown, 0.75);
      o(x, y, r * 1.17, cream);
      o(x, y, r, col);
      o(x - r * 0.25, y - r * 0.4, r * 0.34, white, r * 0.28);
    }
    function rosette(x, y, r, col, angle = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(r, r);
      for (let i = 0; i < 7; i++) {
        c.rotate(T / 7);
        ink(leaf, col, gold, 0.031);
      }
      o(0, 0, 0.27, gold);
      o(0, 0, 0.145, brown);
      c.restore();
    }
    // Hanging points of light and a pair of slowly crossing footlights.
    c.save();
    c.globalCompositeOperation = "screen";
    c.globalAlpha = 0.31;
    for (let i of [-1, 1]) {
      const x = 360 + i * 286,
        dx = 360 + i * (74 + 101 * S(t * 1.43));
      p(
        "M" + x + " 101 L" + (dx - 151) + " 904 H" + (dx + 151) + "Z",
        G(0, 101, 0, 904, "#ffc16500", "#ff956527", "#fec67192", "#fec67100"),
      );
    }
    c.restore();
    for (let i = 0; i < 156; i++) {
      let [a, b, s, h, n] = noise[i],
        x = 720 * a + 21 * S(11 * b + t * 0.62),
        y = 1121 - ((b + t * (0.017 + 0.047 * s)) % 1) * 968;
      const k = (0.44 + 0.43 * S(t * 2 + h * 13)) * (x > 124 && x < 596 && y < 369 ? 0.15 : 0.86);
      alpha(k, () => {
        o(x, y, 1.2 + n * 0.9, cream);
        if (n > 0.72) glow(x, y, 11, gold, 0.78);
      });
    }
    // The casket is 520 units wide. Hinge and rim are projected using the
    // same viewing angle so the lip remains attached throughout the opening.
    const R = 264,
      F = lift * (P * 0.5 - 0.093),
      tilt = mix(0.388, 0.188, lift),
      h = R * tilt;
    const plane = tilt * C(F) - sqrt(1 - tilt * tilt) * S(F),
      thickness = 28 * (sqrt(1 - tilt * tilt) * C(F) + tilt * S(F));
    const center = mix(870, 919, lift);
    c.save();
    c.translate(360, center);
    for (let j = 0; j < 12; j++) {
      let f = j / 11;
      o(0, 194 + 19 * f, 315 - 89 * f, "#16051644", 84 - 26 * f);
    }
    // Turn the winding key before the first note.
    const keyAngle = t * T * (1 - atT(2, 4) * 0.58),
      winding = C(keyAngle);
    line(-245, 62, -310, 64, brass, 12);
    line(-245, 59, -310, 61, cream, 2.25);
    for (let k of [-1, 1]) {
      o(-307, 64 + k * 20 * winding, 20, brass, 19 * A(winding) + 3, brown, 1.3);
      o(-307, 64 + k * 20 * winding, 12, "#521420", 12 * A(winding), gold, 3);
    }
    for (let i of [-1, 1]) {
      c.save();
      c.scale(i, 1);
      p(
        "M145 156L222 139Q230 197 216 218Q202 231 179 214Q188 195 161 173Z",
        metal(162, 64),
        brass,
        1.66,
      );
      gem(202, 204, 9, ruby);
      c.restore();
    }
    const drum = "M-264 0v138C-264 " + (139 + h * 1.34) + " 264 " + (139 + h * 1.34) + " 264 138V0";
    p(
      drum + "Z",
      G(
        -265,
        0,
        265,
        0,
        "#340916",
        "#91152d",
        "#380618",
        "#7c0b1f",
        "#c0202f",
        "#74051e",
        "#300416",
      ),
      brass,
      2.1,
    );
    const rim = metal(-264, 528);
    function hoop(y, width, fill = rim) {
      c.beginPath();
      c.ellipse(0, y, R, h, 0, 0, P);
      c.strokeStyle = fill;
      c.lineWidth = width;
      c.stroke();
    }
    for (let j = -6; j <= 6; j++) {
      const q = (j * P) / 13,
        x = 249 * S(q),
        v = h * C(q);
      c.save();
      c.translate(x, 73 + v);
      c.scale(M(0.13, C(q)), 1);
      p(
        "M0 -45Q12 -29 32 -31V31Q13 29 0 45Q-13 29 -32 31V-31Q-12 -29 0 -45Z",
        j % 2 ? "#5f0a22" : teal,
        gold,
        1.8,
      );
      rosette(0, 0, 26, j % 2 ? gold : cream, 0.22 * j);
      gem(0, 0, 7, j % 2 ? teal : ruby);
      gem(0, -34, 2.8);
      gem(0, 34, 2.8);
      c.restore();
    }
    for (let y of [12, 124, 142]) {
      hoop(y, 13);
      hoop(y - 4, 2, cream);
      hoop(y + 4, 1.82, brass);
    }
    for (let j = 0; j < 45; j++) {
      const q = (j / 44 - 0.5) * P,
        k = C(q);
      o(R * S(q), 133 + h * k, 4.7 * k, cream, 4.6);
    }
    o(0, 0, R, "#5a0d1e", h, rim, 14);
    o(0, 0, R - 23, "#210817", h * 0.87, cream, 2.7);
    o(0, 0, R - 34, teal, h * 0.78, brass, 2.7);
    // The lid has independently engraved outward & inward faces.
    const lid = () => {
      c.save();
      c.translate(0, -h + R * plane);
      o(0, -thickness / 2, R, rim, M(0.01, R * A(plane) + thickness / 2), brass, 2);
      if (A(plane) > 0.006) {
        c.translate(0, plane > 0 ? -thickness : 0);
        c.scale(1, A(plane));
        const inside = plane < 0;
        o(0, 0, R, rim);
        o(0, 0, 252, inside ? teal : ruby, 252, brown, 3);
        o(0, 0, 234, null, 234, gold, 3.6);
        for (let i = 0; i < 70; i++) {
          let q = (i * T) / 70;
          gem(243 * S(q), 243 * C(q), i % 5 ? 3.55 : 5.6, i % 5 ? cream : ruby);
        }
        const medallion = c.createRadialGradient(0, 0, 1, 0, 0, 229);
        medallion.addColorStop(0, inside ? "#ffc57c" : "#ffbea1");
        medallion.addColorStop(0.54, inside ? "#895022" : "#9b1127");
        medallion.addColorStop(1, inside ? "#071c29" : "#43071b");
        o(0, 0, 227, medallion);
        for (let j = 0; j < 36; j++) {
          const angle = (j * T) / 36,
            mid = j % 2 ? 205 : 218;
          c.save();
          c.rotate(angle);
          p(
            "M0 -33Q-24 -176 0 -223Q24 -176 0 -33",
            j % 2 ? "#ffdc9544" : "#43152c55",
            "#ffc96698",
            1.33,
          );
          p("M0 -189Q-20 -135 0 -105Q20 -135 0 -189Z", inside ? "#144047" : "#77062b", gold, 1.41);
          gem(0, -162, 6.36, j % 2 ? ruby : teal);
          gem(0, -mid, 4.61);
          if (!inside) rosette(0, -98, 10, cream);
          c.restore();
        }
        o(0, 0, 79, null, 79, gold, 6);
        if (!inside) {
          rosette(0, 0, 71, cream, -0.4);
          gem(0, 0, 19, ruby);
        } else {
          glow(0, -26, 183, "#ffcf87", 0.63);
          for (let j = 0; j < 12; j++) {
            let a = (T * j) / 12 + t * 0.18;
            glint(181 * S(a), 181 * C(a), 4 + 9 * pow(0.5 + 0.5 * S(2 * t + j), 4));
          }
        }
      }
      c.restore();
    };
    if (plane < 0) lid();
    // Brass turntable and concealed elevator.
    c.save();
    c.beginPath();
    c.rect(-317, -684, 634, 692);
    c.clip();
    c.translate(0, (1 - rise) * 492);
    o(0, 8, 163, metal(-171, 342), 26, brass, 1.6);
    o(0, 3, 151, "#e5a54e", 25, cream, 2.5);
    o(0, 1, 99, "#99501d", 17);
    o(0, 2, 64, "#69301966", 8);
    // Dancer. Heel taps, chakkars, shifting weight, wrists, hair and cloth
    // follow related but slightly delayed phases of the six-beat rhythm.
    const beat = t * P * 2,
      spin = (u) =>
        T * (at(5.73, 7.08, u) - at(9.13, 10.7, u) + 2 * at(13.14, 15.72, u) - at(17.53, 18.95, u));
    const a = spin(t) + 0.63 * S(beat / 3 - 0.6),
      vel = cap(A(spin(t) - spin(t - 0.19)) / 0.91);
    const lag = spin(t - 0.27) + 0.56 * S(((t - 0.31) * T) / 3);
    const rock = 12 * S(beat / 3),
      bob = 6 * S(beat - 0.42) - 4 * vel;
    const hipY = -193 + bob,
      shoulderY = -287 + bob,
      neckX = rock + 13 * S(beat / 3 - 0.96);
    const pearl = G(-55, -254, 46, -300, "#dc9665", "#fff2ca", "#f1b378", "#ffefd4");
    const silk = G(-30, 0, 30, 0, "#600f24", "#b9153a", "#fc5053", "#95102d");

    const arm = (k) => {
      const x = neckX + 35 * k * C(a),
        y = shoulderY + 10 * S(a) * k;
      const up = 0.5 + 0.5 * S(beat * 0.32 + k * 1.54);
      const handX = x + k * (42 + 89 * (1 - up)) * C(a) + 0.23 * rock + 18 * S(beat * 0.49 + k);
      const handY = y + 63 - 164 * up + 16 * C(beat * 0.53 + k);
      const ex = mix(x, handX, 0.54) + k * 37 * C(a) * up,
        ey = mix(y, handY, 0.5) + 17 + 19 * C(a);
      function bone(x1, y1, x2, y2, w, color, e = brass) {
        line(x1, y1, x2, y2, e, w + 2.1);
        line(x1, y1, x2, y2, color, w);
      }
      bone(x, y, ex, ey, 19, pearl);
      bone(x, y, mix(x, ex, 0.59), mix(y, ey, 0.59), 23, silk);
      bone(ex, ey, handX, handY, 15, pearl);
      local(handX, handY, atan2(handY - ey, handX - ex), 1, () => {
        for (let i = 0; i < 6; i++) line(-5 - i * 3, -9, -5 - i * 3, 9, i % 2 ? ruby : gold, 3.3);
        c.rotate(0.53 * S(beat * 0.88) + 0.61 * k);
        o(5, 0, 10, cream, 6.8, brass, 1);
        for (let j = 0; j < 4; j++)
          line(9, j * 2.9 - 5, 21 + 2 * S(j), 1.41 * (j * 3 - 5), cream, 2.6);
        line(3, 2, 9, 10, gold, 3.5);
        o(7, 0, 3.1, ruby);
      });
    };
    const side = S(a) >= 0 ? 1 : -1;
    arm(side);
    for (let k of [-1, 1]) {
      const liftFoot = M(0, k * S(beat + 0.27)),
        heelX = k * C(a) * (34 + 13 * liftFoot),
        heelY = -12 - 21 * liftFoot - 5 * k * S(a);
      line(rock + k * 12, hipY, heelX, heelY, brass, 26);
      line(rock + k * 12, hipY, heelX, heelY, cream, 22);
      local(heelX, heelY, -0.34 * k * liftFoot, 1, () => {
        o(k * 6, 2, 18, ruby, 7.5, brass);
        line(-10, -6, 10, -6, ruby, 7);
        for (let j = 0; j < 5; j++) {
          gem(-11 + 5.6 * j, -11, 2.5, gold);
          gem(-9 + 5 * j, -17, 2.1);
        }
      });
    }
    const wide = 120 + 85 * vel,
      depth = 146 - 40 * vel,
      drag = 15 * S(beat / 3 - 0.87);
    function edge(angle, v) {
      const off = angle + lag,
        r = 21 + (wide - 21) * v ** 1.52;
      return [
        rock + C(off) * r + drag * v,
        hipY +
          v * (depth + 13 * S(off) + 6 * C(5 * off + beat * 0.87) + 3 * S(10 * off - beat * 0.35)),
      ];
    }
    o(rock + drag, hipY + depth, wide, "#550822", 21, brass);
    const j0 = Math.floor((-lag * 28) / P);
    for (let j = j0; j < j0 + 29; j++) {
      const lo = M(-lag, (j * P) / 28),
        hi = N(P - lag, ((j + 1) * P) / 28),
        mid = (lo + hi) / 2;
      if (hi - lo < 1e-5) continue;
      // Cloth panels rotate independently of the face and shoulder axis.
      const l = edge(hi, 1)[0],
        r = edge(lo, 1)[0];
      const stripe = (x, y, col, stroke, lw = 0.8) => {
        const m = (x + y) / 2;
        c.beginPath();
        c.moveTo(...edge(lo, x));
        c.quadraticCurveTo(...edge(lo, m), ...edge(lo, y));
        c.quadraticCurveTo(...edge(mid, y), ...edge(hi, y));
        c.quadraticCurveTo(...edge(hi, m), ...edge(hi, x));
        c.lineTo(...edge(lo, x));
        c.fillStyle = col;
        c.fill();
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = lw;
          c.stroke();
        }
      };
      stripe(0, 1, G(l, 0, r, 0, "#bd6d44", "#fff1c1", "#fff6ec", "#d68d50"), "#e7ae6d");
      stripe(
        0.03,
        0.63,
        G(rock, hipY, rock, hipY + depth * 0.7, "#fff9dfd9", "#fff4daa1", "#ffd99120"),
      );
      stripe(0.64, 0.69, gold, brass);
      stripe(0.7, 0.91, ruby, gold);
      stripe(0.925, 0.967, gold, brass);
      stripe(0.975, 1, teal, gold);
      const offset = S(mid * 8),
        s = M(0, S(mid + lag));
      if (s > 0.14) {
        const [x, y] = edge(mid, 0.81);
        rosette(x, y, 7.3 * s, cream, lag);
        const [u, v] = edge(mid, 0.51);
        o(u, v + 3 * offset, 2.2 * s, ruby);
      }
    }
    const W = 34 + 11 * A(C(a));
    p(
      "M" +
        (neckX - 18) +
        " " +
        (shoulderY - 11) +
        "q-39 15 -31 47L" +
        (rock - 26) +
        " " +
        hipY +
        "H" +
        (rock + 26) +
        "L" +
        (neckX + W) +
        " " +
        (shoulderY + 15) +
        "Q" +
        (neckX + 30) +
        " " +
        (shoulderY - 23) +
        " " +
        (neckX - 18) +
        " " +
        (shoulderY - 11) +
        "Z",
      silk,
      brass,
      2,
    );
    line(rock - 26, hipY, rock + 26, hipY, gold, 8);
    gem(rock, hipY, 7, teal);
    line(neckX - 32, shoulderY, rock + 21, hipY, cream, 16);
    line(neckX - 32, shoulderY, rock + 21, hipY, brass, 8);
    line(neckX, shoulderY - 19, neckX, shoulderY + 2, pearl, 19);
    for (let i = 0; i <= 15; i++)
      o(
        neckX + 27 * C((i * P) / 15),
        shoulderY + 22 * S((i * P) / 15),
        3.4,
        cream,
        3.4,
        brass,
        0.76,
      );
    gem(neckX, shoulderY + 25, 6.5, teal);
    // Glazed porcelain face and the gajra around her bun.
    local(neckX, shoulderY - 43, 0.13 * S(beat * 0.34), 1, () => {
      const yaw = a + 0.38 * S(beat * 0.64),
        s = S(yaw),
        f = C(yaw),
        bunX = -31 * s;
      o(0, -4, 37, dark, 39, brass, 2);
      function bun() {
        o(bunX, -26, 22, dark, 23);
        for (let i = 0; i < 12; i++) {
          let r = (T * i) / 12;
          o(bunX + 21 * S(r), -26 + 21 * C(r), 4.65, cream, 4, brass, 0.5);
        }
        rosette(bunX, -26, 13, ruby);
      }
      if (f > 0) bun();
      if (f > -0.37) {
        c.save();
        c.beginPath();
        c.ellipse(0, 0, 36, 41, 0, 0, T);
        c.clip();
        const F = M(0.11, 0.65 + 0.35 * f);
        c.translate(22 * s, 1);
        c.scale(F, 1);
        p("M-34 -3Q-36 22 -3 36Q6 39 22 22Q32 9 32 -3Q12 -8 0 -24Q-7 -13 -34 -3Z", pearl, brass, 1);
        for (const dir of [-1, 1]) {
          local(dir * 14, 6, 0, 1, () => {
            c.scale(dir, 1);
            p("M-10 2Q-1 -6 13 -3 Q0 6 -10 2", dark);
            o(0, -1, 1, white);
            p("M-7 -6Q5 -12 11 -6", null, dark, 2);
          });
        }
        p("M-7 20Q0 22 9 19Q2 28 -7 20", ruby);
        o(0, -2, 2.2, ruby);
        gem(0, -13, 4.55, teal);
        c.restore();
      }
      for (let k of [-1, 1]) {
        if (k * s > 0.32 || f < -0.23) continue;
        const ear = k * 33 * C(yaw) - 11 * s;
        gem(ear, 9, 4.3, gold);
        gem(ear + 3 * C(beat), 20, 5.34, ruby);
      }
      if (f <= 0) bun();
    });
    arm(-side);
    c.restore();
    if (plane >= 0) lid();
    // Faceted latch at the front of the cylinder.
    local(0, 61 + h, 0, 1, () => {
      rosette(0, 0, 46, gold);
      gem(0, 0, 22, ruby);
      glint(-7, -7, 8 + 16 * pow(M(0, S(4 * t)), 8));
    });
    c.restore();
    for (let j = 0; j < 40; j++) {
      const [a, b, f] = noise[j];
      let phase = (a + 0.168 * t) % 1;
      const x = 360 + (b - 0.5) * (160 + 298 * phase),
        y = 929 - 460 * phase;
      alpha(rise * (1 - phase) * (0.47 + 0.4 * S(7 * t + j)), () => glint(x, y, 6 + 11 * f));
    }
    // Engraved opera titles above the open brass lid.
    function title(a, b, caption, body, extra) {
      alpha(interval(a, b), () => {
        c.translate(0, 18 * (1 - atT(a, a + 0.78)));
        text(caption.toUpperCase(), 360, 153, 19, "Arial", gold, 384, 4.5);
        text(body, 360, 240, 83, "FilmSerif", cream, 511);
        text(extra, 360, 314, 44, "FilmItalic", gold, 504);
      });
    }
    title(-0.7, 3.61, "One little key", d.welcomeTop, d.welcomeBottom);
    title(3.47, 8.86, "Celebrate the " + d.occasion + " of", d.first + " & " + d.second, "with us");
    title(8.72, 13.41, "The first note", d.date, d.time);
    title(13.27, 18.42, "A night at", d.venue, d.city);
    title(18.28, 25.1, "With love", d.first + " & " + d.second, d.closing);
  };
}

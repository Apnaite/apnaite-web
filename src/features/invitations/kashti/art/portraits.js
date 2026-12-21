// Miniature portrait rig. Each feature moves around the vertical meridian of
// the skull. Far-side features recede under the silhouette as the head turns.

const { PI, cos, sin, abs, max, min } = Math,
  tau = 2 * PI;
const sat = (a) => min(1, max(0, a)),
  smooth = (a) => ((a = sat(a)), a * a * (3 - 2 * a));
const ivory = "#fff4c9",
  gold = "#e7ac43",
  umber = "#74321e",
  hair = "#221516",
  brown = "#451d16";
function paint(c) {
  const shape = (p, f, s, l = 1) => {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = l;
      c.stroke(p);
    }
  };
  const path = (d, ...args) => {
    const p = new Path2D(d);
    shape(p, ...args);
    return p;
  };
  const oval = (x, y, a, b, ...args) => {
    const p = new Path2D();
    p.ellipse(x, y, a, b, 0, 0, tau);
    shape(p, ...args);
    return p;
  };
  const gem = (x, y, r, color = "#17615b") => {
    oval(x, y, r * 1.3, r * 1.43, ivory, umber, r * 0.13);
    oval(x, y, r, r * 1.07, color, gold, r * 0.36);
    oval(x - r * 0.26, y - r * 0.38, r * 0.24, r * 0.22, "#fffbdc");
  };
  const linear = (x, y, x1, y1, ...cols) => {
    const g = c.createLinearGradient(x, y, x1, y1);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  };
  const pearls = (p, q, r, N, size, ink = ivory) => {
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        b = 1 - t;
      oval(
        b * b * p[0] + 2 * b * t * q[0] + t * t * r[0],
        b * b * p[1] + 2 * b * t * q[1] + t * t * r[1],
        size,
        size,
        ink,
        "#ac622e",
        size * 0.3,
      );
    }
  };
  return { path, oval, linear, gem, pearls };
}
export { paint as mewarPaint };
export const kashtiHead = (
  c,
  { bride = false, x, y, size, yaw = 0, pitch = 0, blink = 0, party = false, gaze = 0, smile = 0 },
) => {
  const { path: P, oval: E, linear: L, gem, pearls } = paint(c);
  const sign = sin(yaw) < 0 ? -1 : 1,
    k = cos(yaw),
    back = smooth((-k + 0.01) / 0.56),
    v = abs(sin(yaw)),
    f = max(0, k);
  const turn = v * (1 - 0.07 * back),
    mid = turn * 34,
    ear = -33 * k - 6 * v;
  const skin = L(-25, 40, 26, 4, "#a55632", "#dc8850", "#f0af73", "#ffcf91", "#ffe3b2");
  const vel = party ? "#be1950" : "#aa1422",
    saff = party ? "#ff9c69" : "#ffbd82";
  c.save();
  c.translate(x, y);
  c.scale((sign * size) / 100, size / 100);
  c.rotate(pitch * (0.48 + 0.52 * v));
  c.lineJoin = c.lineCap = "round";
  const veil = L(-42, -4, 40, -24, "#601522", vel, "#e54537", "#8f101d");
  // Nape, turban tail and hair.
  if (bride) {
    E(-2, 1, 40, 43, hair, brown, 1.25);
    P("M-39 1Q-45 32 -41 60Q-24 47 12 43L19 9Z", hair);
  } else {
    P("M-38 -3 Q-43 20 -37 27 L-22 32 Q10 29 17 6L20 -25Z", hair, brown);
    c.save();
    c.globalAlpha *= 1 - smooth((-k - 0.55) / 0.42);
    P("M-37 -9Q-35 15 -46 41L-31 36L-25 23L-24 -9Z", saff, umber);
    P("M-35 6L-41 35M-31 13L-35 27", null, "#c46b3b", 1.7);
    c.restore();
  }
  const chin = 23 * turn,
    jaw = 29 + 5 * v;
  if (!bride && back > 0) P("M-39 -14 Q-44 26 -23 35Q28 53 34 17L33 -24Z", hair);
  if (back < 1) {
    const a = mid,
      z = smooth((v - 0.41) / 0.57);
    const edge = 34 + 2 * v;
    c.save();
    if (back > 0) {
      c.beginPath();
      c.rect(-50 + back * 97, -55, 100, 118);
      c.clip();
      c.translate(6 * back, 0);
    }
    const face = P(
      "M-32 5Q-37 -34 3 -35 Q36 -31 " +
        edge +
        " 2 L" +
        (edge - 1) +
        " 12 Q" +
        (edge + 1) +
        " 19 " +
        (edge - 1) +
        " 25 Q" +
        (34 + v) +
        " 31 " +
        jaw +
        " " +
        (32 + v * 5) +
        " Q" +
        (chin + 10) +
        " 48 " +
        chin +
        " 47 Q" +
        (chin - 11) +
        " 48 -21 33Q-31 26 -32 5Z",
      skin,
      umber,
      1.25,
    );
    c.save();
    c.clip(face);
    const flush = c.createRadialGradient(a * 0.91 - 13, 21, 0, a * 0.91 - 13, 21, 14);
    flush.addColorStop(0, "#c2322680");
    flush.addColorStop(1, "#cc2e2600");
    E(a * 0.91 - 13, 21, 15, 15, flush);
    if (!bride) {
      const top = ear + 6;
      P(
        "M-41 0L" +
          top +
          " 0Q" +
          top +
          " 25 " +
          (a - 11) +
          " 29Q" +
          (a - 5) +
          " 26 " +
          (a + 3) +
          " 28Q" +
          (a + 23) +
          " 27 " +
          (a + 33) +
          " 2L44 52L-36 59Z",
        L(0, 48, 0, 17, "#26191a", "#17151a", "#3c231a"),
      );
      P(
        "M" +
          (a - 15) +
          " 28 Q" +
          (a - 1) +
          " 20 " +
          (a + 14) +
          " 28 Q" +
          (a + 6) +
          " 38 " +
          (a - 5) +
          " 36Z",
        skin,
      );
    }
    const fore = a * 0.92;
    P(
      "M-42 -37H44L40 2 Q" +
        (fore + 13) +
        " -8 " +
        fore +
        " -23 Q" +
        (fore - 17) +
        " -6 " +
        (ear + 5) +
        " -2 L" +
        ear +
        " 16 L-44 29Z",
      hair,
    );
    for (let i = 0; i < 3; i++)
      P(
        "M" +
          (fore - 2) +
          " -24 Q" +
          (fore - 11) +
          " " +
          (-14 - i * 4) +
          " " +
          ear +
          " " +
          (-4 - i * 4),
        null,
        "#76503b",
        0.92,
      );
    // Almond eyes, kajal wing, pupil and separately closing eyelids.
    for (const side of [1, -1]) {
      const far = side > 0,
        foreshorten = far ? smooth((k - 0.61) / 0.27) : 1;
      if (foreshorten < 0.025) continue;
      const ex = far ? 15 * k + 25 * v : -15 * f + 20 * v,
        h = (1 - sat(blink)) * (bride ? 4.85 : 3.95);
      c.save();
      c.translate(ex, 8);
      c.scale(-side * (bride ? 1 : 0.9) * foreshorten, 1);
      P("M-12 -6 Q-6 -16 11 -11 Q10 -8 7 -8 Q-3 -12 -12 -6Z", hair, hair, bride ? 0.45 : 1.05);
      const curve = "M-12 -2 Q-2 " + (6 - 3 * h) + " 10 1";
      if (h > 0.6) {
        c.save();
        c.clip(P(curve + " Q1 " + (4 + h) + " -12 -2Z", "#fff8dc"));
        const u = -side * (3.5 * turn + gaze * sign);
        E(u, 0, 4.7, 5, "#5e321a");
        E(u + 0.35, -0.3, 3.2, 4, "#160e0e");
        E(u + 1, -2, 1.16, 1.2, "#fffaf1");
        c.restore();
        P("M-12 -2 Q1 " + (4 + h) + " 10 1", null, brown, 1.1);
      }
      P(curve, null, hair, bride ? 2.6 : 2.05);
      if (bride) P("M-17 -7Q-11 -3 -5 -4L-11 0Z", hair);
      c.restore();
    }
    c.restore();
    // Projected tip and bridge. The silhouette extends past the cheek in profile.
    const nx = turn * (bride ? 40 : 42);
    P(
      "M" +
        (a - 1) +
        " 7 Q" +
        (a + 3 * z) +
        " 14 " +
        nx +
        " 19 Q" +
        (nx + 1) +
        " 23 " +
        (a - 1) +
        " 22 L" +
        (a - 6) +
        " 22",
      skin,
      "#a05437",
      1.18,
    );
    P("M" + (a - 7) + " 22q2 -2.2 5 -.4", null, "#81341d", 1.37);
    const lip = a * 0.861;
    c.save();
    c.translate(lip, 31);
    c.scale(1 - 0.28 * z, 1);
    P(
      "M-12 " + (-3 - smile * 3) + " Q-6 -2 -1 -2 L1 -1L3 -2 L9 -2 Q2 7 -4 3Z",
      bride ? "#bb2430" : "#92341c",
    );
    P("M-12 " + (-3 - smile * 3) + " Q-5 1 8 -1", null, "#691723", 1.35);
    if (!bride) P("M-18 -2Q-3 -11 1 -6Q5 -8 10 -3L9 0Q5 -4 0 -4Q-14 2 -18 -2Z", hair);
    c.restore();
    if (bride) {
      E(a * 0.915, -2, 2.05, 2.28, "#b3171c");
      pearls([ear, -3], [a * 0.6, -9], [a * 0.91, -20], 12, 1.58);
      gem(a * 0.87, -13, 4.4);
    }
    E(ear, 14, 5, 8, skin, umber, 1);
    P("M" + (ear - 3) + " 15q2 -9 5 -4l-2 6", null, "#b9653e", 1.4);
    if (bride) {
      gem(ear - 1, 21, 3.7);
      gem(ear - 2, 32, 4.9);
      E(ear - 2, 39, 2.5, 3.6, ivory, umber, 0.62);
      E(a - 11, 30, 9, 9, null, "#a45b20", 2.1);
      E(a - 11, 30, 9, 9, null, "#ffeb97", 1.07);
      pearls([ear, 22], [(a + ear) / 2, 36], [a - 19, 31], 8, 1.18);
    } else gem(ear, 21, 2.4);
    c.restore();
  }
  if (bride) {
    // The outside fold sweeps across the back of the head on the returning turn.
    const m = 12 * turn + 20 * back,
      n = Math.min(39, -33 * k - 17 * turn + 22 * back);
    const hem =
      "M" + m + " -41 Q" + (n - 2) + " -35 " + n + " 2 Q" + (n + 3) + " 24 " + (n - 6) + " 53";
    P(hem + "L-46 59 Q-55 -20 -32 -36Q-16 -55 " + m + " -41Z", veil, umber);
    if (back > 0.001) {
      c.save();
      c.beginPath();
      c.rect(-50, -55, 96 * smooth(back / 0.92), 122);
      c.clip();
      P("M-44 19Q-44 -49 0 -44Q43 -46 42 11L43 56Q-12 51 -46 57Z", veil);
      c.restore();
    }
    c.save();
    c.globalAlpha *= 1 - smooth((-k - 0.31) / 0.44);
    P(hem, null, "#a55d26", 8);
    P(hem, null, "#ffcf68", 6);
    P(hem, null, "#9a2217", 2.5);
    P("M-36 -21 Q-19 -51 " + m + " -41", null, ivory, 2.1);
    for (let i = 0; i < 5; i++) E(n - 2, 1 + i * 10, 1.7, 1.7, ivory);
    c.restore();
  } else {
    const tw = smooth((-k - 0.56) / 0.43);
    c.rotate(0.235 * tw);
    const cloth = L(-39, 4, 33, -32, "#a9472b", saff, "#f29757", "#ffdb9b", "#d9683e");
    P(
      "M-41 7 Q-57 -26 -25 -42 Q6 -56 30 -40Q45 -33 37 -12Q10 -21 -24 5Q-35 12 -41 7Z",
      cloth,
      umber,
      1.5,
    );
    for (let i = 0; i < 5; i++) {
      const d =
        "M" +
        (-42 + i * 8) +
        " " +
        (1 - i * 4) +
        "Q" +
        (-36 + i * 7) +
        " -33 " +
        (4 + i * 5) +
        " -43";
      P(d, null, "#ad4d2c", 1.3);
      P(d + "l3 0", null, "#ffe5b466", 2.6);
    }
    P("M-40 8 Q-23 -23 39 -29 L38 -15Q20 -21 -28 8Z", cloth, umber, 1);
    P("M-38 7 Q-12 -21 39 -22", null, "#ffdc84", 2.25);
    if (k > -0.35) {
      c.save();
      c.globalAlpha *= smooth((k + 0.35) / 0.4);
      const j = 29 * v + 4 * k;
      P("M" + j + " -29 q1 -19 -14 -22q21 -3 17 21Z", "#edc370", "#984a27", 1);
      gem(j, -26, 6, "#ae1924");
      pearls([j, -25], [j - 14, -16], [j - 29, -18], 7, 1.53);
      c.restore();
    }
  }
  c.restore();
};

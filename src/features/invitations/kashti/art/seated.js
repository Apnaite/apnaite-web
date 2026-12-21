import { kashtiHead, mewarPaint } from "./portraits";
// The portrait in the royal barge. Coordinate space is the boatmaker's drawing
// (1920 x 819). Elbows and wrists solve separately, with one shared contact point.

const { sin, cos, PI, atan2, sqrt, hypot, min, max, abs } = Math;
const ease = (n) => ((n = min(1, max(0, n))), n * n * (3 - 2 * n));
const between = (t, a, b) => ease((t - a) / (b - a));
const section = (t, a, b, c, d) => between(t, a, b) - between(t, c, d);
const mix = (a, b, x) => a + (b - a) * x;
const gold = "#ffdc7c",
  dark = "#7d321c",
  ivory = "#fff2d1",
  red = "#a61827",
  emerald = "#105243";
// Tile the repeating brocade once. The changing garment outlines supply
// their own masks, so the embroidery follows each moving sleeve.
const brocades = new Map();
function brocade(c, accent, r) {
  const key = accent + r;
  if (!brocades.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = r * 2;
    const brush = tile.getContext("2d");
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        const x = (i + 0.5 * (j % 2)) * r,
          y = j * r;
        brush.fillStyle = accent;
        brush.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (PI * k) / 2 + 0.4,
            X = x + cos(a) * r * 0.145,
            Y = y + sin(a) * r * 0.145;
          brush.moveTo(X, Y);
          brush.ellipse(X, Y, r * 0.124, r * 0.064, a, 0, PI * 2);
        }
        brush.fill();
        brush.fillStyle = ivory;
        brush.beginPath();
        brush.arc(x, y, r * 0.071, 0, PI * 2);
        brush.fill();
      }
    brocades.set(key, c.createPattern(tile, "repeat"));
  }
  return brocades.get(key);
}
export const seated = (ctx, x, y, w, h, time) => {
  const c = ctx,
    { path: P, linear: L, gem, pearls } = mewarPaint(c);
  const t = (time + 9.6) % 9.6;
  const his = section(t, 1.32, 2.69, 8.1, 9.4),
    hers = section(t, 2.08, 3.43, 7.64, 9.35);
  const lean = section(t, 2.42, 4.72, 7, 9.22);
  const glance = section(t, 4.47, 5.23, 5.56, 6.46);
  const reach = section(t, 2.9, 4.28, 7.2, 8.6),
    hand = section(t, 3.52, 4.74, 6.93, 8.44);
  const rise = section(t, 4.8, 6, 6.28, 7.34);
  const blink = (...at) => max(...at.map((a) => ease(1 - abs(t - a) / 0.132)));
  const breath = sin(time * 2.04),
    breeze = sin(time * 1.65);
  const man = [602 + 47 * his + 36 * lean, 351 + 6 * breath + 12 * lean + 9 * glance];
  const lady = [1020 - 52 * hers - 33 * lean, 384 + 6 * cos(time * 2.3) + 3 * lean + 16 * glance];
  const bx = lady[0],
    by = lady[1],
    gx = man[0],
    gy = man[1];
  c.save();
  c.translate(x, y);
  c.scale(w / 1920, h / 819);
  c.lineJoin = c.lineCap = "round";
  c.imageSmoothingQuality = "low";
  const silk = L(432, 595, 690, 435, "#b97a45", "#ffe4b4", "#fff9dc", "#edb777", "#ffefca");
  const ruby = L(869, 562, 1092, 690, "#6c0c22", "#a21627", "#d02731", "#851127", "#cf3c29");
  const skin = L(0, 362, 0, 512, "#ca6941", "#ffce98", "#ef9b65", "#e79858");
  function cloth(d, color, bounds, accent, spacing = 25) {
    const p = P(d, color, dark, 4);
    const pattern = brocade(c, accent, spacing);
    pattern.setTransform(new DOMMatrix().translate(bounds[0], bounds[1]));
    c.fillStyle = pattern;
    c.fill(p);
  }
  function band(d, width, inner = red) {
    P(d, null, dark, width + 4);
    P(d, null, gold, width);
    P(d, null, inner, width * 0.64);
    c.save();
    c.setLineDash([1, width * 0.53]);
    P(d, null, ivory, width * 0.22);
    c.restore();
  }
  // Clip the figures to the inside lip. The painted rail remains in front.
  c.clip(new Path2D("M175 0H1604V637 Q1390 701 794 690 Q398 693 175 624Z"));
  // Far sleeve and forearm resting on the cushions.

  cloth(
    "M" +
      (gx - 26) +
      " " +
      (gy + 72) +
      "Q" +
      (gx + 91) +
      " " +
      (gy + 55) +
      " 799 481Q884 495 960 483L971 520 Q839 521 740 505 L625 557Z",
    silk,
    [590, 418, 378, 142],
    "#ae652e98",
  );
  // Groom's collar, brocade angarkha, sash and strands of pearls.
  P("M" + (gx - 43) + " " + gy + "l8 118 h80l-9 -100Z", skin, dark, 3);
  cloth(
    "M" +
      (gx - 60) +
      " " +
      (gy + 57) +
      "Q" +
      (gx + 4) +
      " " +
      (gy + 99) +
      " " +
      (gx + 49) +
      " " +
      (gy + 57) +
      "Q" +
      (gx + 118) +
      " " +
      (gy + 64) +
      " " +
      (gx + 105) +
      " " +
      (gy + 140) +
      "L686 654L417 662L420 491Q435 419 " +
      (gx - 60) +
      " " +
      (gy + 57) +
      "Z",
    silk,
    [397, 388, 410, 310],
    "#b47535a9",
    24,
  );
  band(
    "M" +
      (gx - 61) +
      " " +
      (gy + 58) +
      "Q" +
      gx +
      " " +
      (gy + 115) +
      " " +
      (gx + 48) +
      " " +
      (gy + 60),
    14,
    "#d38436",
  );
  const sash =
    "M" + (gx - 101) + " " + (gy + 89) + " Q" + (gx - 36) + " " + (gy + 160) + " 486 665";
  band(sash, 63, "#d68146");
  P(sash, null, "#fbce87", 22);
  c.save();
  c.setLineDash([1, 20]);
  P(sash, null, "#b13827", 9);
  c.restore();
  // Bridal odhni is anchored behind the head. The lower end trails with a lag.
  const fall = 1250 + breeze * 23;
  const odh =
    "M" +
    (bx - 32) +
    " " +
    (by - 58) +
    " Q" +
    (bx + 39) +
    " " +
    (by - 112) +
    " " +
    (bx + 103) +
    " " +
    (by - 3) +
    "Q" +
    (bx + 206) +
    " 566 " +
    fall +
    " 628 L1345 698H912L" +
    (bx - 64) +
    " " +
    (by + 9) +
    "Z";
  cloth(odh, ruby, [841, 284, 516, 435], "#ffca64", 30);
  band(
    "M" +
      (bx + 18) +
      " " +
      (by - 69) +
      "Q" +
      (bx + 90) +
      " " +
      (by - 31) +
      " " +
      (bx + 118) +
      " " +
      (by + 90) +
      " Q" +
      (bx + 188) +
      " 621 " +
      (fall + 32) +
      " 684",
    21,
    "#a91916",
  );
  P(
    "M" +
      (bx - 37) +
      " " +
      (by + 8) +
      "L" +
      (bx - 51) +
      " " +
      (by + 121) +
      "h90L" +
      (bx + 28) +
      " " +
      (by + 12) +
      "Z",
    skin,
    dark,
    3,
  );
  cloth(
    "M" +
      (bx - 48) +
      " " +
      (by + 58) +
      "Q" +
      bx +
      " " +
      (by + 107) +
      " " +
      (bx + 44) +
      " " +
      (by + 73) +
      " Q1090 457 1081 566L1020 658H873Q901 581 " +
      (bx - 85) +
      " " +
      (by + 133) +
      "Q" +
      (bx - 88) +
      " " +
      (by + 86) +
      " " +
      (bx - 48) +
      " " +
      (by + 58) +
      "Z",
    ruby,
    [806, 421, 290, 233],
    gold,
  );
  band("M" + (bx + 58) + " " + (by + 67) + "Q967 529 886 593", 23);
  for (const [mx, my, bride] of [
    [gx, gy, false],
    [bx, by, true],
  ]) {
    for (let i = 0; i < 3; i++) {
      const ax = mx - (bride ? 45 : 71) - i * 6,
        ex = mx + (bride ? 47 : 69) + i * 4;
      const mid = bride ? mx - 20 : mx + 20;
      const cy = my + 158 + i * (bride ? 52 : 67);
      pearls(
        [ax, my + 66],
        [mid, cy],
        [ex, my + 70],
        16 + i * 6,
        i === 1 ? 4.7 : 4.1,
        i === 1 ? gold : ivory,
      );
      gem((ax + 2 * mid + ex) / 4, (my + 68 + cy) / 2, i === 1 ? 6.3 : 8, i === 2 ? emerald : red);
    }
  }
  // Skirt, crossed legs and curved folds.
  cloth(
    "M262 702 Q384 558 579 603 Q776 533 801 685 L790 710Z",
    silk,
    [241, 548, 599, 166],
    "#be7839ae",
    18,
  );
  for (let j = 0; j < 7; j++) P("M" + (350 + j * 37) + " 693q22 -59 76 -76", null, "#98461945", 6);
  band("M510 595Q449 611 407 694", 68, "#dc8d4b");
  cloth("M638 711Q776 569 881 578Q1039 565 1188 706Z", ruby, [655, 558, 586, 180], gold, 24);
  for (let i = -3; i <= 3; i++)
    P(
      "M" + (883 + 21 * i) + " 590 Q" + (883 + 54 * i) + " 626 " + (886 + 73 * i) + " 700",
      null,
      "#5a0b217a",
      10,
    );
  band("M775 704Q874 606 933 590Q994 599 1114 687", 25);
  // Layered sleeves and bangles. Lengths are solved in drawing units.
  function joint(a, b, len, rad, sw) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy) || 1;
    const along = (len * len - rad * rad + d * d) / (2 * d),
      across = sw * sqrt(max(0, len * len - along * along));
    return [a[0] + (dx * along - dy * across) / d, a[1] + (dy * along + dx * across) / d];
  }
  function arm(a, b, thick, style, cuff = false) {
    const len = hypot(b[1] - a[1], b[0] - a[0]);
    c.save();
    c.translate(...a);
    c.rotate(atan2(b[1] - a[1], b[0] - a[0]));
    const bare = style === 0,
      half = style === 2,
      r = thick * 0.5;
    const d =
      "M0 " +
      -r +
      " Q" +
      len * 0.36 +
      " " +
      -r * 1.16 +
      " " +
      len +
      " " +
      -0.59 * r +
      "L" +
      len +
      " " +
      0.59 * r +
      "Q" +
      len * 0.61 +
      " " +
      r +
      " 0 " +
      r +
      " A" +
      r +
      " " +
      r +
      " 0 0 1 0 " +
      -r +
      "Z";
    const g = bare
      ? L(0, -r, 0, r, "#d17448", "#ffce91", "#fab881", "#cf7049")
      : half
        ? ruby
        : L(0, -r, 0, r, "#ebbe7d", "#ffecd0", "#fff1bd", "#d89857");
    if (bare) P(d, g, dark, 2.5);
    else cloth(d, g, [-r, -r, len + r, 2 * r], half ? gold : "#b869299d", 20);
    if (cuff)
      for (let j = 0; j < (bare ? 7 : 3); j++) {
        const u = len - j * 5 - 3;
        P(
          "M" + u + " " + -r * 0.78 + " q5 " + 0.78 * r + " 0 " + 1.56 * r,
          null,
          j % 2 ? dark : "#be7726",
          6,
        );
        P(
          "M" + u + " " + -r * 0.78 + " q5 " + 0.78 * r + " 0 " + 1.56 * r,
          null,
          j % 2 ? red : gold,
          3.4,
        );
      }
    c.restore();
  }
  function palm(x, y, angle, bride, flip) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip ? -1 : 1, 1);
    if (bride) c.scale(0.88, 0.9);
    const g = L(-6, -20, 40, 26, "#ffc796", "#fbb77f", "#e98a56");
    P(
      "M-3 -15 Q24 -24 45 -11Q60 -7 72 4 Q75 12 67 10Q70 18 58 17Q54 24 40 19Q33 26 15 14L-3 12Z",
      g,
      dark,
      2.7,
    );
    P("M25 9L40 19M34 4L58 17M41 -2L67 10", null, "#ad5831", 2.1);
    P("M0 -10Q17 -17 28 -17L46 -13Q53 -9 47 -6L29 -6", g, "#ac4b24", 2.5);
    gem(31, 4, bride ? 3.3 : 4.2, emerald);
    c.restore();
  }
  // Her outside arm rests over the pleated skirt.
  arm([bx + 88, by + 118], [1055, 574], 72, 2, true);
  arm([1055, 574], [944, 607], 55, 0, true);
  palm(944, 607, -0.31, true, true);
  const wr = [mix(623, 781, reach), mix(601, 564 - 42 * rise, reach) - 18 * sin(reach * PI)];
  const a = [gx - 137, gy + 128],
    el = joint(a, wr, 134, 170, 1);
  arm(a, el, 92, 1);
  arm(el, wr, 69, 1, true);
  palm(...wr, mix(0.43, -0.28, reach), false, false);
  const nx = bx - 11,
    ny = by + 120;
  const wrist = [
    mix(nx, 880, hand) - 30 * sin(hand * PI),
    mix(ny + 6, 542 - 42 * rise, hand) - 23 * sin(PI * hand),
  ];
  const sh = [bx - 62, by + 126],
    el2 = [bx - 89 + 9 * hand - 3 * sin(hand * PI), 576 + 25 * hand - 16 * rise];
  arm(sh, el2, 57, 2, true);
  arm(el2, wrist, 46, 0, true);
  // The two eyelines settle a beat apart. She glances down at their clasp.
  kashtiHead(c, {
    bride: false,
    x: gx,
    y: gy,
    size: 179,
    yaw: 0.12 + 1.27 * his,
    pitch: 0.2 - 0.183 * his + 0.21 * glance + 0.026 * breath,
    gaze: his,
    blink: blink(1.29, 4.59, 7.82),
    smile: lean,
  });
  kashtiHead(c, {
    bride: true,
    x: bx,
    y: by,
    size: 161,
    yaw: -0.23 - 1.13 * hers,
    pitch: 0.23 - 0.342 * hers + 0.408 * glance + 0.018 * cos(2.78 * time),
    gaze: -hers,
    blink: blink(2.14, 4.68, 5.94, 7.8),
    smile: lean,
  });
  palm(...wrist, mix(-1.86, -PI - 0.07, hand), true, false);
  c.restore();
};

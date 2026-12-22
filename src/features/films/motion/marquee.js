// Marquee. A Bombay movie premiere, a velvet proscenium and a travelling
// strip of tickets. Text remains part of the moving set throughout.
export default function createScene({ Path2D }) {
  const { sin, cos, abs, min, max, PI } = Math,
    tau = 2 * PI;
  const unit = (x) => min(1, max(0, x)),
    mod = (x) => x - Math.floor(x);
  const ramp = (a, b, t) => {
    const u = unit((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  let seed = 85472;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bits = Array.from({ length: 190 }, () => [rand(), rand(), rand(), rand(), rand()]);
  const gilt = "#ffd782",
    milk = "#fff4d3",
    ink = "#07171c";
  function draw(c, t, d, assets) {
    const f = (a, b) => ramp(a, b, t);
    const pair = d.first + " & " + d.second;
    const G = (x, y, a, b, ...cols) => {
      const g = c.createLinearGradient(x, y, a, b);
      cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
      return g;
    };
    const bg = (x, y, w, h, k) => {
      c.fillStyle = k;
      c.fillRect(x, y, w, h);
    };
    const line = (x, y, w, h, k, l = 1) => {
      c.strokeStyle = k;
      c.lineWidth = l;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(w, h);
      c.stroke();
    };
    const dot = (x, y, r, k) => {
      c.fillStyle = k;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.fill();
    };
    const spot = (x, y, r, k, opacity = 1) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, k);
      g.addColorStop(1, k + "00");
      c.save();
      c.globalAlpha *= opacity;
      bg(x - r, y - r, 2 * r, 2 * r, g);
      c.restore();
    };
    function flash(x, y, r, u) {
      c.save();
      c.globalAlpha *= unit(u);
      c.globalCompositeOperation = "screen";
      spot(x, y, r * 1.7, "#ff9d61");
      spot(x, y, r * 0.7, "#fff0b8");
      c.translate(x, y);
      c.rotate(0.5 * t);
      for (let i = 0; i < 4; i++) {
        c.rotate(PI * 0.5);
        c.fillStyle = milk;
        c.beginPath();
        c.moveTo(-0.082 * r, 0);
        c.lineTo(0, r);
        c.lineTo(0.082 * r, 0);
        c.fill();
      }
      c.restore();
    }
    function text(str, x, y, size, font, fill, w = 535, tracking = 0, weight = 400) {
      c.save();
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.font = weight + " " + size + 'px "' + font + '"';
      c.letterSpacing = tracking + "px";
      c.fillStyle = fill;
      c.fillText(str, x, y, w);
      c.restore();
    }
    function titles(s, y, size, maxWidth, color, n = 0) {
      c.save();
      c.translate(360, y);
      c.rotate(n);
      const label = (i, k) => text(s, 0, i, size, "FilmCinzel", k, maxWidth, 0.1, 600);
      label(5, "#620d0d");
      label(3, "#a33222");
      label(2, "#c78944");
      label(0, G(0, -size * 0.5, 0, size * 0.5, "#e9973e", "#fffad3", "#ffdd83", color));
      c.restore();
    }
    function star(x, y, r, fill) {
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.rotate(-PI / 2);
      for (let i = 0; i < 10; i++) {
        c.lineTo(i % 2 ? r * 0.41 : r, 0);
        c.rotate(PI * 0.2);
      }
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      c.restore();
    }
    function confetti(n = 125) {
      for (let i = 0; i < n; i++) {
        const [a, b, w, m, z] = bits[i],
          u = mod(b + t * (0.15 + w * 0.14));
        const x = 860 * a - 80 + 68 * cos(t * 1.6 + m * 6),
          y = -10 + u * 1310;
        c.save();
        c.translate(x, y);
        c.rotate(t * 4 + m * tau);
        c.globalAlpha *= x > 119 && x < 590 && y > 218 && y < 1053 ? 0.38 : 0.9;
        c.scale(0.3 + w, cos(t * 6 + a * tau));
        bg(-4, -6, 8, 14, z < 0.12 ? "#ed3936" : G(0, -6, 0, 6, "#f27828", milk, gilt));
        c.restore();
      }
    }
    function site(ending) {
      c.drawImage(assets["marquee-cinema.webp"], 0, 0, 720, 1280);
      c.save();
      c.globalCompositeOperation = "screen";
      // Sweep four rotating searchlights behind the fluted crown.
      const skyline = new Path2D(
        "M0 425L32 415L86 283L128 251L128 231L169 221L172 182L235 162L236 130L278 124L285 87L309 80L312 57L347 46L359 20L376 43L409 48L418 76L442 84L448 127L490 140L493 179L550 187L559 232L590 233L631 268L690 423L720 426V0H0Z",
      );
      c.clip(skyline);
      for (let j = 0; j < 4; j++) {
        const x = j % 2 ? 690 : 15;
        const a = (j % 2 ? -1 : 1) * (0.9 + 0.82 * cos(t * 1.5 + j * 3.7));
        c.save();
        c.translate(x, 510);
        c.rotate(a * 0.51);
        c.beginPath();
        c.moveTo(-8, 0);
        c.lineTo(-74, -770);
        c.lineTo(84, -770);
        c.lineTo(8, 0);
        c.fillStyle = G(-67, 0, 75, 0, "#fbe6bc00", "#fdfcff56", "#ffdfa600");
        c.fill();
        c.restore();
      }
      c.restore();
      const label = ending ? d.date : "THE " + d.occasion.toUpperCase() + " OF";
      const main = pair;
      // Chasing bulbs alternate as the marquee comes to life.
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 44; i++) {
          const x = 50 + i * 14.4,
            y = j ? 693 : 526;
          const state = mod(i * 0.12 - (j ? 1 : -1) * t * 1.6);
          if (state < 0.32) {
            dot(x, y, 4.3, milk);
            spot(x, y, 14, "#ffdb72", 0.6);
          }
        }
      c.save();
      c.beginPath();
      c.rect(53, 543, 613, 132);
      c.clip();
      const q = ending ? 1 : f(0.67, 1.38);
      c.translate(0, 149 * (1 - q));
      c.shadowColor = "#f6521c";
      c.shadowBlur = 11;
      text(label.toUpperCase(), 360, 574, 23, "Arial", gilt, 510, 5, 700);
      text(main, 360, 633, 66, "FilmCinzel", milk, 558, 0, 500);
      c.translate(0, -151);
      text("YOU ARE INVITED", 360, 610, 43, "FilmCinzel", gilt, 528, 2, 500);
      c.restore();
      for (let i = 0; i < 45; i++) {
        const [a, b, z, w] = bits[i],
          s = mod((t * w + b) * 0.45);
        c.fillStyle = "rgba(255,235,159," + s * (1 - s) + ")";
        c.fillRect(718 * a - 7 + sin(t * 2 + z * 6) * 10, 1030 + 202 * b, 15 + z * 25, 1.8);
      }
      for (let i = 0; i < 14; i++) {
        const [a, b, z, k] = bits[i];
        const h = 1 - abs(mod(t * 0.52 + k) - 0.5) * 13;
        if (h > 0) flash(i % 2 ? 80 + 148 * a : 490 + 146 * a, 315 + b * 574, 22 + 23 * z, h);
      }
      const base = ending ? d.closing : d.welcome;
      bg(0, 1005, 720, 275, G(0, 1005, 0, 1280, "#01080c00", "#01080c95", "#01080cf5"));
      text(base, 360, 1128, 59, "FilmItalic", milk, 606);
      text(
        (ending ? d.venue + "   ·   " + d.city : d.city + "   ·   " + d.date).toUpperCase(),
        360,
        1195,
        22,
        "Arial",
        gilt,
        606,
        4,
      );
      if (ending) confetti();
    }
    function poster() {
      bg(0, 0, 720, 1280, "#022833");
      c.drawImage(assets["marquee-couple.webp"], 0, 0, 720, 1080);
      bg(0, 633, 720, 647, G(0, 650, 0, 1110, "#05273400", "#032535aa", "#03222b"));
      // Billboard illumination walks along the border, then across the title.
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = i === 1 ? gilt : "#df934e";
        c.lineWidth = i === 1 ? 2 : 1;
        c.strokeRect(24 + i * 5, 24 + i * 5, 672 - 10 * i, 1232 - 10 * i);
      }
      for (const sx of [0, 1])
        for (const sy of [0, 1]) {
          c.save();
          c.translate(sx ? 690 : 30, sy ? 1250 : 30);
          c.scale(sx ? -1 : 1, sy ? -1 : 1);
          for (let j = 0; j < 6; j++) line(2, 2, 8 + j * 13, 73 - j * 13, gilt, 2);
          star(31, 31, 16, milk);
          c.restore();
        }
      const a = f(5.1, 6.35);
      c.save();
      c.globalAlpha *= a;
      c.translate(0, (1 - a) * 69);
      const y = 721;
      star(165, y, 9, gilt);
      star(555, y, 9, gilt);
      text("NOW STARRING", 360, y, 23, "Arial", gilt, 350, 6, 700);
      c.save();
      c.translate(-722 * (1 - f(5.17, 6.26)), 0);
      titles(d.first, 833, 115, 550, "#ffd159", -0.044);
      c.restore();
      text("&", 360, 928, 81, "FilmItalic", milk, 140);
      c.save();
      c.translate(722 * (1 - f(5.49, 6.62)), 0);
      titles(d.second, 1021, 115, 550, "#ffc652", -0.044);
      c.restore();
      text("A lifetime in the making", 360, 1164, 43, "FilmItalic", milk, 556);
      c.restore();
      flash(28, 32 + 1190 * mod(t * 0.35), 28, 0.95);
      flash(690, 1250 - 1190 * mod(t * 0.35), 28, 0.95);
      flash(120 + 467 * mod(t * 0.42), 868 - 33 * mod(t * 0.42), 22, 0.85);
      c.save();
      c.globalCompositeOperation = "screen";
      const u = t * 1.5;
      spot(260 + 160 * cos(u), 422 + 59 * sin(u), 223, "#ffb944", 0.17 + 0.085 * sin(t * 3));
      for (let i = 0; i < 75; i++) {
        const [a, b, s, m, r] = bits[i],
          x = mod(a + t * 0.01) * 720;
        dot(
          x,
          1290 - 1310 * mod(b + t * (0.013 + s * 0.035)),
          r * 1.8 + 0.2,
          "rgba(255,236,162," + (0.41 + 0.37 * cos(m * 6 + t * 3)) + ")",
        );
      }
      c.restore();
    }
    // The curtains retain a hem and their pleats compress as they are drawn.
    function curtains(q) {
      if (q < 0.001) return;
      for (const s of [0, 1]) {
        c.save();
        if (s) {
          c.translate(720, 0);
          c.scale(-1, 1);
        }
        const w = 398 * q;
        for (let i = 0; i < 9; i++) {
          const l = ((i - 1) * w) / 9,
            r = ((i + 1) * w) / 9;
          const v = sin(i * 0.7 + t * 2) * 7 * q,
            wo = (1 - q) * 110;
          const shape =
            "M" +
            l +
            " -20 Q" +
            (l - wo + v) +
            " 723 " +
            l +
            " 1320 H" +
            r +
            "Q" +
            (r - wo + v) +
            " 693 " +
            r +
            " -20Z";
          c.fillStyle = G(
            l,
            0,
            r,
            0,
            "#400010",
            "#a51927",
            "#fa4642",
            "#bd1e27",
            "#640d1a",
            "#2e0511",
          );
          c.fill(new Path2D(shape));
        }
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = i === 1 ? "#a06b2c" : gilt;
          c.lineWidth = i === 1 ? 7 : 2;
          const p = w - i * 6 - 2;
          c.stroke(
            new Path2D(
              "M" +
                p +
                " 0Q" +
                (p - 110 * (1 - q) + sin(t * 2 + 5.6) * 7 * q) +
                " 693 " +
                p +
                " 1320",
            ),
          );
        }
        bg(0, 0, 420 * q, 1280, G(0, 0, 0, 1280, "#2c030ba8", "#46060f00", "#2b0207bc"));
        c.restore();
      }
    }
    function ticket(i) {
      const venue = i === 1;
      c.save();
      c.translate(360, 640);
      const stock = G(
        -301,
        -220,
        301,
        430,
        ...(venue ? ["#bce5d5", "#6bb7ac", "#aeebd3"] : ["#ecb966", "#fbdea4", "#f5bd6e"]),
      );
      const ac = venue ? "#023841" : "#831813";
      const shape = new Path2D();
      shape.roundRect(-288, -484, 576, 968, 5);
      for (const s of [-1, 1]) {
        shape.moveTo(s * 288 + 28, 251);
        shape.arc(s * 288, 251, 28, 0, tau);
      }
      c.fillStyle = stock;
      c.fill(shape, "evenodd");
      c.clip(shape, "evenodd");
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = ac;
        c.lineWidth = i === 0 ? 4 : 1.1;
        c.strokeRect(-272 + i * 6, -468 + i * 6, 544 - i * 12, 936 - i * 12);
      }
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        for (let j = 0; j < 8; j++) line(253, -451, 249 - 8 * j, -303 - j * 15, ac, 1.7);
        star(213, -398, 15, ac);
        star(219, 410, 13, ac);
        c.restore();
      }
      c.save();
      c.setLineDash([10, 8]);
      line(-264, 251, 264, 251, ac, 2.2);
      c.restore();
      text("★  PREMIERE  ★", 0, -392, 22, "Arial", ac, 323, 4, 700);
      text(pair, 0, -307, 55, "FilmItalic", ac, 470);
      for (let j = 0; j < 3; j++)
        line(-205, -251 + j * 6, 205, -251 + j * 6, ac, j === 1 ? 2.4 : 0.9);
      text(venue ? "THE VENUE" : "SAVE THE DATE", 0, -157, 25, "Arial", ac, 440, 4.5, 700);
      const name = venue ? d.venue : d.date;
      text(name, 0, -55, 75, "FilmCinzel", ink, 474, 0.1, 500);
      text(venue ? d.city : d.time, 0, 66, 59, "FilmSerif", ac, 455);
      const stamp = f(venue ? 15.73 : 11.56, venue ? 16.14 : 11.97);
      const spin = t * tau * 0.24;
      for (let j = -5; j <= 5; j++) {
        const a = spin + 0.33 * j,
          sz = 5 + abs(sin(a)) * 6;
        if (abs(j) > 1) star(j * 38, 158, sz, ac);
      }
      if (stamp > 0) {
        c.save();
        c.translate(0, 165);
        c.globalAlpha *= stamp;
        c.rotate((1 - stamp) * 0.77 - 0.12);
        const k = 1 + (1 - stamp) * 2;
        c.scale(k, k);
        for (let i = 0; i < 2; i++) {
          c.strokeStyle = ac;
          c.lineWidth = i ? 1 : 3;
          c.beginPath();
          c.arc(0, 0, 49 - 5 * i, 0, tau);
          c.stroke();
        }
        for (let j = 0; j < 32; j++) {
          c.rotate(tau / 32);
          line(0, 33, 0, 40, ac, 1.4);
        }
        star(0, 0, 30, ac);
        c.restore();
      }
      text(venue ? "SEE YOU THERE" : "ADMIT ALL", 0, 329, 36, "Arial", ac, 441, 4, 800);
      text(venue ? d.date : d.occasion + " premiere", 0, 405, 35, "FilmItalic", ac, 369);
      c.restore();
    }
    function reel() {
      const a = f(13.69, 14.8);
      bg(0, 0, 720, 1280, "#090d11");
      for (let j = 0; j < 2; j++)
        for (let i = -1; i < 26; i++) {
          const x = j ? 665 : 20,
            y = i * 56 + mod(t * 0.4 - a * 22) * 56;
          const path = new Path2D();
          path.roundRect(x, y, 34, 29, 5);
          c.fillStyle = "#f5c673";
          c.fill(path);
          spot(x + 17, y + 14, 32, "#f5c169", 0.33);
        }
      for (let i = 0; i < 2; i++) {
        c.save();
        c.translate(0, (i - a) * 1223 + 6 * cos(t * 2));
        c.translate(360, 640);
        c.rotate(0.021 * cos(t * 1.5));
        c.translate(-360, -640);
        ticket(i);
        c.restore();
      }
      for (let j = 0; j < 110; j++) {
        const [a, b, z] = bits[j];
        dot(720 * a, 1280 * mod(b + Math.floor(t * 10) * 0.23), z * 1.4, "#6f390c43");
      }
      const g = t * 0.4;
      spot(748, 620 + 485 * sin(g), 372, "#f7741a", 0.25 + 0.22 * sin(t * 1.2));
      for (let j = 1; j < 4; j++)
        line(38 + j * 217 + sin(j + t * 18), 0, 39 + j * 217, 1280, "#fff2c34c", 0.9);
    }
    function shutter(k) {
      if (k < 0.001) return;
      c.save();
      c.translate(360, 640);
      c.rotate(0.42 * PI * k);
      const r = 830 * (1 - k);
      for (let j = 0; j < 10; j++) {
        c.rotate(0.2 * PI);
        const blade = new Path2D(
          "M" +
            r +
            " " +
            -0.34 * r +
            " L" +
            (r + 1200) +
            " " +
            (-0.34 * r + 19) +
            " L" +
            (r + 1200) +
            " 1420 L" +
            r +
            " " +
            (0.35 * r + 3) +
            "Z",
        );
        c.fillStyle = G(r, 0, r + 398, 900, "#101a1e", "#344647", "#00121b");
        c.fill(blade);
        c.strokeStyle = "#b4975d";
        c.lineWidth = 1.3;
        c.stroke(blade);
      }
      c.restore();
    }
    if (t < 4.82) site(false);
    else if (t < 9.91) poster();
    else if (t < 18.99) reel();
    else site(true);
    curtains(f(3.96, 4.78) - f(5.04, 6.09));
    shutter(f(9.32, 9.91) - f(9.92, 10.48) + f(18.39, 18.98) - f(19.02, 19.74));
  }
  return draw;
}

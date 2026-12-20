import { duration, venue, type Draft, type Film, type Timeline } from "./story";
type Ctx = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
const rand = (n: number) => Math.abs(Math.sin(n * 812.77) * 10973.13) % 1;
function ease(n: number) {
  const x = Math.max(0, Math.min(n, 1));
  return x * x * (3 - 2 * x);
}
function dot(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function burst(c: Ctx, t: number, x: number, y: number, hue: string) {
  if (t < 0 || t > 2.3) return;
  c.save();
  c.globalAlpha *= 1 - ease((t - 1) / 1.3);
  for (let i = 0; i < 68; i++) {
    const a = i * 2.4,
      r = 70 + rand(i) * 126;
    for (let j = 0; j < 5; j++) {
      const age = Math.max(0, t - j * 0.032),
        radius = r * (1 - Math.exp(-age * 2.4));
      dot(
        c,
        x + radius * Math.cos(a),
        y + radius * Math.sin(a) + 45 * age * age,
        2.7 - j * 0.49,
        j === 0 ? "#fffde4" : hue,
      );
    }
  }
  c.restore();
}
function celebration(c: Ctx, scene: string, t: number) {
  if (scene === "Welcome") {
    burst(c, t - 0.36, 166, 130, "#ffb847");
    burst(c, t - 1.67, 544, 176, "#ffdbac");
    burst(c, t - 2.72, 341, 30, "#ffbcbe");
    return;
  }
  const turmeric = scene === "Haldi";
  if (!turmeric && !["Baraat", "Mayra", "Reception", "Sangeet"].includes(scene)) return;
  const colors = turmeric ? ["#fda20a", "#ffcf39", "#f67716"] : ["#d71a45", "#f13947", "#ff8295"];
  c.save();
  // Keep the moving petals above the captions and away from faces.
  for (let k = 1; k <= 32; k++) {
    const depth = rand(k + 177);
    const a = k * 3.17 + t * (2.2 + depth);
    const y = ((rand(k + 8) * 980 + t * (113 + depth * 120)) % 980) - 170;
    const x = rand(k + 41) * 804 - 42 + 40 * Math.sin(a * 0.51);
    const clear = ease((y - 124) / 100) * (1 - ease((y - 486) / 160));
    const edge = ease((Math.abs(x - 360) - 220) / 104);
    c.globalAlpha = (1 - clear * (1 - edge)) * (1 - ease((y - 648) / 150)) * (0.5 + depth * 0.46);
    if (c.globalAlpha < 0.03) continue;
    const r = 4 + 11 * depth * depth;
    c.save();
    c.translate(x, y);
    c.rotate(a * 0.64);
    c.scale(0.18 + Math.abs(Math.cos(a)) * 0.8, 1);
    c.beginPath();
    c.moveTo(0, r);
    c.bezierCurveTo(-1.2 * r, 0, -r, -1.3 * r, 0, -0.72 * r);
    c.bezierCurveTo(0.85 * r, -1.12 * r, 1.4 * r, -0.18 * r, 0, r);
    c.fillStyle = colors[k % 3];
    c.fill();
    c.restore();
  }
  c.restore();
}

function atmosphere(c: Ctx, time: number, t: number, i: number, sea: boolean) {
  c.save();
  if (i === 5 && !sea) {
    burst(c, t - 0.05, 180, 254, "#ffac42");
    burst(c, t - 0.8, 520, 321, "#ff98a7");
    burst(c, t - 1.64, 308, 206, "#ffcf73");
  }
  if (i === 0 || i === 5) {
    for (let k = 1; k <= 98; k++) {
      const x = rand(k) * 700,
        y = 700 + rand(k + 271) * 403;
      c.fillStyle = "rgba(255,240,174," + (0.4 + 0.39 * Math.sin(4 * time + k)) + ")";
      c.fillRect(x + Math.sin(time + k) * 12, y, 2 + rand(k * 5) * 19, 1.8);
    }
    if (sea)
      for (let b = 0; b < 4; b++) {
        const x = 730 - t * 148 + b * 52,
          y = 253 + Math.sin(b * 2) * 63 - 20 * t,
          h = 13 * Math.cos(t * 7 + b);
        c.beginPath();
        c.moveTo(x - 21, y - h);
        c.quadraticCurveTo(x - 7, y - 9, x, y);
        c.quadraticCurveTo(x + 6, y - 8, x + 20, y - h);
        c.strokeStyle = "#233433bb";
        c.lineWidth = 2.6;
        c.stroke();
      }
  }
  // Petals tumble on different axes and drift across the cuts.
  for (let k = 1; k < 57; k++) {
    const z = rand(k + 19),
      a = k + time * (0.8 + z),
      r = 2 + z * z * 12;
    const x = rand(k + 45) * 860 - 70 + Math.sin(a * 0.7) * 59;
    const y = ((rand(k) * 1500 + time * (65 + z * 128)) % 1500) - 110;
    if (x > 127 && x < 593 && y > 180 && y < 664 && i === 1) continue;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(0.2 + 0.8 * Math.abs(Math.cos(2 * a)), 1);
    c.fillStyle = sea
      ? ["#fffef4e0", "#f9d4b1ee", "#ffb9acee"][k % 3]
      : ["#ffbd43ec", "#f76953ee", "#ffdd84e8"][k % 3];
    c.beginPath();
    c.moveTo(0, -r);
    c.bezierCurveTo(r * 1.3, -r / 2, r * 0.63, r * 0.79, 0, r);
    c.quadraticCurveTo(-r, r * 0.2, 0, -r);
    c.fill();
    c.restore();
  }
  c.restore();
}
function shutters(c: Ctx, t: number) {
  if (t >= 1.45) return;
  const offset = 360 * ease(t / 1.45);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(360 + sign * offset, 0);
    c.scale(sign, 1);
    c.fillStyle = "#07292d";
    c.fillRect(0, 0, 362, 1280);
    c.strokeStyle = "#b88a4e";
    c.lineWidth = 2;
    for (const pad of [9, 18, 39]) c.strokeRect(pad, pad, 360 - pad * 2, 1280 - 2 * pad);
    c.strokeStyle = "#996f39";
    for (let x = 78; x < 330; x += 68)
      for (let y = 96; y < 1240; y += 64) {
        c.beginPath();
        for (let j = 0; j <= 16; j++) {
          const a = (j * tau) / 16,
            r = j % 2 ? 16 : 30;
          c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
        }
        c.closePath();
        c.stroke();
      }
    dot(c, 32, 640, 21, "#cca05c");
    dot(c, 32, 640, 14, "#724828");
    dot(c, 32, 640, 8, "#eeca79");
    c.restore();
  }
}
function words(
  c: Ctx,
  text: string,
  size: number,
  y: number,
  font = "FilmSerif",
  color = "#fff9e8",
  width = 608,
) {
  c.font = size + "px " + font;
  const span = Math.max(1, c.measureText(text).width);
  if (span > width) c.font = (size * width) / span + "px " + font;
  c.fillStyle = color;
  c.fillText(text, 360, y, width);
}
function lines(c: Ctx, text: string, y: number, size: number) {
  c.font = size + "px FilmSerif";
  let split = 0;
  if (c.measureText(text).width > 604) {
    for (let i = 1; i < text.length; i++)
      if (text[i] === " " && Math.abs(text.length / 2 - i) < Math.abs(text.length / 2 - split))
        split = i;
  }
  if (split) {
    words(c, text.slice(0, split), size, y - size * 0.5);
    words(c, text.slice(split + 1), size, y + size * 0.62);
  } else words(c, text, size, y);
}
function ornament(c: Ctx, y: number, extent: number, gold: string) {
  c.strokeStyle = gold;
  c.lineWidth = 1.6;
  for (const s of [1, -1]) {
    c.beginPath();
    c.moveTo(360 + s * 21, y);
    c.lineTo(360 + s * (21 + extent * 112), y);
    c.stroke();
    dot(c, 360 + s * (21 + extent * 112), y, 2.3, gold);
  }
  c.save();
  c.translate(360, y);
  c.rotate(Math.PI / 4);
  c.fillStyle = gold;
  c.fillRect(-7, -7, 14, 14);
  c.restore();
}
function caption(c: Ctx, f: Film, d: Draft, i: number, t: number, sea: boolean) {
  const s = f.shots[i],
    gold = sea ? "#ffe5ac" : "#ffda8d",
    special = sea ? "FilmScript" : "FilmItalic";
  const enter = ease((t - (i === 0 ? 0.66 : 0.14)) / 0.78);
  c.save();
  c.globalAlpha *= enter * (1 - ease((t - s.seconds + 0.44) / 0.44));
  c.translate(0, 30 * (1 - enter));
  c.textAlign = "center";
  c.shadowColor = "#14110ba6";
  c.shadowBlur = 9;
  c.shadowOffsetY = 3;
  if (s.kind === "parents") {
    words(c, "Together with", 66, 850, "FilmItalic", gold);
    ornament(c, 921, enter, gold);
    lines(c, d.parents || "Family names", 1030, 56);
  } else if (s.kind === "names") {
    words(c, "T H E   W E D D I N G   O F", 27, 755, "FilmSerif", gold);
    ornament(c, 799, enter, gold);
    words(c, d.first || "First name", sea ? 135 : 104, 911, special);
    words(c, "&", 60, 979, "FilmItalic", gold);
    words(c, d.second || "Second name", sea ? 135 : 104, 1098, special);
  } else if (s.kind === "event") {
    const info = d.events[i],
      date = new Date(info.date + "T00:00:00Z");
    const [h, m] = info.time.split(":");
    const stamp =
      (isNaN(+date)
        ? "Date"
        : date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })) +
      "   ·   " +
      (h ? (+h % 12 || 12) + ":" + m + (+h >= 12 ? " PM" : " AM") : "Time");
    words(
      c,
      f.portraitClips ? s.title.toUpperCase() : s.title,
      f.portraitClips ? 92 : sea ? 146 : 110,
      880,
      f.portraitClips ? "FilmSerif" : special,
    );
    ornament(c, 931, enter, gold);
    words(c, stamp, f.portraitClips ? 45 : 40, 1005, "FilmSerif", gold);
    lines(c, venue(f, d, i) || "Venue", 1092, f.portraitClips ? 44 : 40);
  } else {
    if (f.portraitClips && s.kind === "intro") {
      const event = f.shots.findIndex((x) => x.kind === "event" && !x.optional);
      const wedding = new Date(d.events[event].date + "T00:00:00Z");
      if (Number.isFinite(+wedding)) {
        words(
          c,
          wedding
            .toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })
            .toUpperCase(),
          38,
          1154,
          "FilmSerif",
        );
      }
    }
    lines(c, s.kind === "intro" ? d.welcome : d.closing, 882, 45);
    ornament(c, 957, enter, gold);
    words(
      c,
      s.kind === "intro"
        ? f.portraitClips
          ? "Save the Date"
          : "You’re invited"
        : (d.first || "…") + " & " + (d.second || "…"),
      sea ? 117 : 88,
      1080,
      special,
      gold,
    );
  }
  c.restore();
}
export function draw(
  c: Ctx,
  f: Film,
  d: Draft,
  line: Timeline,
  images: CanvasImageSource[],
  time: number,
) {
  const sea = f.slug === "jasmine-tide";
  c.save();
  c.scale(c.canvas.width / 720, c.canvas.height / 1280);
  const active = line.findIndex((s) => time + 1e-7 < s.start + s.seconds);
  const pos = active === -1 ? line.length - 1 : active;
  const { index: i, start, seconds } = line[pos],
    t = time - start;
  if (f.portraitClips) {
    c.drawImage(images[i], 0, 0, 720, 1280);
    const shade = c.createLinearGradient(0, 530, 0, 1280);
    shade.addColorStop(0, "#23100900");
    shade.addColorStop(0.4, "#28100990");
    shade.addColorStop(0.72, "#270d09cc");
    shade.addColorStop(1, "#190b09ea");
    c.fillStyle = shade;
    c.fillRect(0, 530, 720, 750);
    celebration(c, f.shots[i].title, t);
    // Fine embers in the foreground, clear of the faces and lettering.
    for (let k = 1; k <= 58; k++) {
      const r = rand(k + 58);
      const x =
        (k % 2 ? 720 : 0) + (k % 2 ? -1 : 1) * (rand(k) * 112 + Math.sin(time * 1.3 + k) * 23);
      const y = 1320 - ((rand(k * 21) * 1360 + time * (24 + r * 90)) % 1360);
      const glow = 0.28 + 0.24 * Math.sin(time * 3 + k);
      c.globalAlpha = glow;
      dot(c, x, y, 1 + 3 * r, "#ffe8a1");
      c.globalAlpha = glow * 0.16;
      dot(c, x, y, 4 + 8 * r, "#ffb531");
    }
    c.globalAlpha = 1;
    caption(c, f, d, i, t, false);
    // A short amber flare connects consecutive shots on the downbeat.
    const pulse = 1 - ease(Math.min(t, seconds - t) / 0.26);
    if (pulse > 0) {
      const flare = c.createRadialGradient(630, 160, 60, 620, 120, 1330);
      flare.addColorStop(0, "#fffacc");
      flare.addColorStop(0.54, "#ffb354");
      flare.addColorStop(1, "#b8321400");
      c.globalAlpha = pulse * 0.27;
      c.fillStyle = flare;
      c.fillRect(0, 0, 720, 1280);
    }
    c.globalAlpha = Math.max(1 - ease(time / 0.5), ease((time - duration(line) + 0.75) / 0.75));
    c.fillStyle = "#180613";
    c.fillRect(0, 0, 720, 1280);
    c.restore();
    return;
  }
  if (f.clips) {
    // The subject motion is already authored in the clip. Keep the camera fixed.
    c.fillStyle = "#290d0a";
    c.fillRect(0, 0, 720, 1280);
    c.drawImage(images[i], 0, 0, 720, 720);
    const velvet = c.createLinearGradient(0, 554, 0, 1280);
    velvet.addColorStop(0, "#350e0b00");
    velvet.addColorStop(0.235, "#48130f");
    velvet.addColorStop(0.72, "#350e0b");
    velvet.addColorStop(1, "#200807");
    c.fillStyle = velvet;
    c.fillRect(0, 554, 720, 726);
    for (let k = 1; k <= 46; k++) {
      const x = rand(k * 7) * 720 + Math.sin(k + time * 0.8) * 22;
      const y = 1310 - ((rand(k) * 620 + time * (16 + rand(k + 9) * 26)) % 620);
      c.save();
      c.globalAlpha = 0.15 + 0.12 * Math.sin(time * 2 + k);
      dot(c, x, y, 1 + rand(k + 6) * 3, "#ffde8b");
      c.restore();
    }
    c.strokeStyle = "#ffd68180";
    c.lineWidth = 1.5;
    c.strokeRect(20, 21, 680, 1238);
    for (const side of [1, -1]) {
      c.save();
      c.translate(side === 1 ? 20 : 700, 1259);
      c.scale(side, 1);
      for (let n = 0; n < 4; n++) {
        c.beginPath();
        c.ellipse(32, -32, 11, 42, n * 0.53, 0, tau);
        c.stroke();
      }
      c.restore();
    }
    caption(c, f, d, i, t, false);
    c.fillStyle =
      "rgba(44,7,3," + Math.max(1 - ease(t / 0.29), ease((t - seconds + 0.29) / 0.29)) + ")";
    c.fillRect(0, 0, 720, 1280);
    c.restore();
    return;
  }
  function scene(n: number, p: number) {
    const zoom = 1.03 + (n % 2 === 0 ? p : 1 - p) * 0.104;
    const w = 720 * zoom,
      h = 1280 * zoom;
    c.drawImage(
      images[n],
      (720 - w) * (0.5 + (p - 0.5) * (sea ? 0.78 : -0.6)),
      (1280 - h) * (0.29 + p * 0.31),
      w,
      h,
    );
  }
  if (pos && t < 0.65) {
    scene(line[pos - 1].index, 1);
    c.globalAlpha = ease(t / 0.65);
  }
  scene(i, t / seconds);
  c.globalAlpha = 1;
  atmosphere(c, time, t, i, sea);
  const g = c.createLinearGradient(0, 530, 0, 1280);
  const ink = sea ? "4,52,52" : "24,10,29";
  g.addColorStop(0, "rgba(" + ink + ",0)");
  g.addColorStop(0.48, "rgba(" + ink + ",.78)");
  g.addColorStop(1, "rgba(" + ink + ",.97)");
  c.fillStyle = g;
  c.fillRect(0, 530, 720, 750);
  caption(c, f, d, i, t, sea);
  if (!sea && i === 0) shutters(c, t);
  if (sea && i === 0) {
    c.fillStyle = "rgba(255,246,221," + (1 - ease(t / 1.12)) + ")";
    c.fillRect(0, 0, 720, 1280);
  }
  c.fillStyle = "rgba(5,21,23," + ease((time - duration(line) + 0.48) / 0.48) + ")";
  c.fillRect(0, 0, 720, 1280);
  c.restore();
}

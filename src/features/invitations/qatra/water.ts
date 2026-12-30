import { bloomDuration, prepareBloom, prepareWand } from "./bloom";

// World coordinates match the palace artwork. Use height as the reference so the
// droplet, ripples and flame stay anchored as a phone changes its viewport.
type Ink = CanvasRenderingContext2D;
type Scene = "pool" | "lotus" | "portrait";
export type Phase = Scene | "ripples" | "petals";
const portraitAt = bloomDuration + 1.5; // Hold the fully opened rings before the reveal.
const finishAt = portraitAt + 3.72;
const width = 940,
  height = 1674,
  tau = Math.PI * 2;
export const art: Record<Exclude<Scene, "lotus">, string> = {
  pool: "/images/invitation-templates/qatra/pool.webp",
  portrait: "/images/invitation-templates/qatra/portrait.webp",
};
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (v: number) => {
  const n = clamp(v);
  return n * n * (3 - 2 * n);
};
const grain = (i: number) => {
  const d = Math.sin(i * 127.1 + 31.71) * 3739.43;
  return d - Math.floor(d);
};
function glow(c: Ink, x: number, y: number, r: number, a: number, colour = "255,174,60") {
  if (a <= 0 || r < 0.01) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "rgba(" + colour + "," + a + ")");
  g.addColorStop(0.4, "rgba(" + colour + "," + a * 0.34 + ")");
  g.addColorStop(1, "rgba(" + colour + ",0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function star(c: Ink, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -size);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, size, 0);
    c.rotate(Math.PI / 2);
  }
  c.fillStyle = "#fff3bd";
  c.fill();
  c.restore();
}
function water(c: Ink, x: number, y: number, r: number, alpha: number, ratio = 0.17) {
  if (alpha < 0.002 || r <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  const light = c.createLinearGradient(x - r, 0, x + r, 0);
  for (const [n, col] of [
    [0, "#faaa4522"],
    [0.18, "#ffd98b"],
    [0.39, "#ffbd5430"],
    [0.65, "#fff5cc"],
    [0.86, "#ef984555"],
    [1, "#ffc6711a"],
  ] as const)
    light.addColorStop(n, col);
  c.strokeStyle = light;
  c.lineWidth = 2.2;
  c.beginPath();
  c.ellipse(x, y, r, r * ratio, 0, 0, tau);
  c.stroke();
  c.lineWidth = 0.8;
  c.beginPath();
  c.ellipse(x, y + 4, r * 0.98, r * ratio, 0, 0, Math.PI);
  c.stroke();
  c.restore();
}
function jewel(c: Ink, x: number, y: number, r: number, stretch: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r * stretch);
  const g = c.createLinearGradient(-1, -1, 0.48, 1);
  for (const [n, col] of [
    [0, "#fffbe4"],
    [0.27, "#d07913"],
    [0.48, "#93400c"],
    [0.68, "#ffaf1c"],
    [0.87, "#ffff9d"],
    [1, "#fff1c7"],
  ] as const)
    g.addColorStop(n, col);
  c.fillStyle = g;
  c.lineWidth = 0.08;
  c.strokeStyle = "#ffe399";
  c.beginPath();
  c.moveTo(0, -1.8);
  c.bezierCurveTo(0.11, -1, 1, -0.6, 1, 0.1);
  c.bezierCurveTo(1, 1.3, -1, 1.3, -1, 0.1);
  c.bezierCurveTo(-1, -0.6, -0.11, -1, 0, -1.8);
  c.fill();
  c.stroke();
  c.fillStyle = "#fffce4";
  c.beginPath();
  c.ellipse(-0.49, -0.16, 0.14, 0.31, 0.5, 0, tau);
  c.fill();
  c.restore();
}
function atmosphere(c: Ink, scene: Scene, t: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 41; i++) {
    const f = t * (0.17 + 0.19 * grain(i + 90)) + i * 11,
      x = grain(i) * 940 + 26 * Math.cos(f),
      y = (grain(i + 410) * 1600 - ((t * (6 + grain(i + 230) * 12)) % 1600) + 1600) % 1600;
    if (scene === "portrait" && y < 585 && x > 145 && x < 795) continue;
    const intensity = (0.5 + 0.5 * Math.sin(3 * f)) ** 2;
    glow(c, x, y, 6 + grain(i + 42) * 13, intensity * 0.24);
    glow(c, x, y, 2 + grain(i + 39) * 3, intensity * 0.78, "255,224,140");
  }
  const flame = scene === "portrait" ? [734, 1470] : [770, 1461];
  glow(
    c,
    flame[0] + Math.sin(t * 7) * 2,
    flame[1],
    86 + 9 * Math.sin(t * 4.6),
    0.28 + 0.075 * Math.sin(t * 8),
  );
  if (scene === "portrait") glow(c, 207, 1455, 87 + 7 * Math.sin(t * 5), 0.28);
  if (scene !== "portrait") {
    for (let i = 0; i < 4; i++) {
      const f = (t * 0.24 + i * 0.25) % 1;
      water(c, 464, 1205, 62 + f * 565, Math.sin(f * Math.PI) * 0.54, 0.147);
    }
    // A field of short reflected glints follows the lanterns on the water.
    for (let i = 0; i < 62; i++) {
      const x = [132, 175, 307, 626, 680, 741][i % 6] + (grain(i + 42) - 0.5) * 42;
      const y = 960 + grain(i + 718) * 129;
      const v = 0.5 + 0.5 * Math.sin(i * 4 + t * (2.1 + grain(i + 11)));
      c.fillStyle = "rgba(255,207,117," + 0.38 * v * v + ")";
      c.beginPath();
      c.ellipse(x + v * 6, y, 3 + v * 10, 1.25, 0, 0, tau);
      c.fill();
    }
  }
  if (scene === "pool") {
    const n = 0.5 + 0.5 * Math.sin(3.4 * t);
    glow(c, 464, 993, 47 + 14 * n, 0.46 + 0.23 * n);
    star(c, 459, 997, 5 + 11 * n);
    star(c, 525, 518, 17 * Math.max(0, Math.sin(t * 1.9)) ** 8);
  }
  c.restore();
}
function impact(c: Ink, t: number) {
  const fall = clamp(t / 0.59),
    age = t - 0.59;
  if (age < 0) {
    const y = 993 + 212 * fall * fall;
    glow(c, 464, y, 69, 0.86);
    jewel(c, 464, y, 10.3 + fall * 3, 1 + 0.36 * Math.sin(fall * Math.PI));
    glow(c, 464, 1250 - 45 * fall, 14 + 25 * fall, 0.42 * fall);
    return;
  }
  glow(c, 464, 1205, 85 + 210 * age, 0.91 * (1 - smooth(age / 0.86)));
  for (let i = 0; i < 5; i++) {
    const dt = age - 0.093 * i;
    if (dt > 0) water(c, 464, 1205, 790 * Math.pow(dt, 0.74), 0.98 * (1 - smooth(dt / 1.3)), 0.2);
  }
  for (let i = 0; i < 37; i++) {
    const a = tau * grain(i + 10),
      speed = 165 + grain(i + 90) * 240,
      z = (505 + grain(i + 42) * 301) * age - 1170 * age * age;
    if (z <= 0) continue;
    const x = 464 + Math.cos(a) * speed * age,
      y = 1205 + 0.24 * Math.sin(a) * speed * age - z;
    glow(c, x, y, 11, 0.62);
    jewel(c, x, y, 1 + grain(i) * 3, 0.82);
  }
}
function reveal(c: Ink, img: HTMLImageElement, progress: number) {
  if (progress <= 0) return;
  if (progress >= 1) {
    c.drawImage(img, 0, 0, width, height);
    return;
  }
  // The portrait rises out of the lotus. Keep their faces at the centre
  // of the opening until the image settles into the full-frame composition.
  const k = smooth(progress);
  const offset = 580 * (1 - smooth((progress - 0.09) / 0.25));
  const y = 370 + offset;
  const r = (1160 + 310 * k * k) * k;
  const edge = new Path2D();
  for (let i = 0; i <= 196; i++) {
    const a = (i * tau) / 196;
    const radius = r * (1 + 0.093 * Math.cos(8 * a + k * 2) * (1 - k));
    const dx = radius * Math.cos(a),
      dy = radius * Math.sin(a);
    if (i === 0) edge.moveTo(464 + dx, y + dy);
    else edge.lineTo(464 + dx, y + dy);
  }
  edge.closePath();
  c.save();
  c.clip(edge);
  c.drawImage(img, 0, offset, width, height);
  c.restore();
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const [w, alpha] of [
    [62, 0.055],
    [28, 0.115],
    [11, 0.28],
    [3, 0.92],
  ]) {
    c.strokeStyle = "rgba(255,187,91," + alpha + ")";
    c.lineWidth = w;
    c.stroke(edge);
  }
  c.restore();
}
// Tangential launch, drag, gravity and spin vary for every petal.
function shower(c: Ink, t: number) {
  for (let i = 0; i < 66; i++) {
    const dt = t - grain(i + 77) * 0.82;
    if (dt < 0) continue;
    const vx = 1550 * (grain(i + 210) - 0.5),
      vy = 750 + grain(i + 230) * 1580;
    const range = (1 - Math.exp(-1.33 * dt)) / 1.33;
    const x = 465 + vx * range + 47 * Math.sin(i + dt * 3),
      y = 935 - vy * range + dt * dt * 228;
    if (y > 1705 || y < -62 || x < -60 || x > 1000) continue;
    const r = (6 + grain(i + 38) * 19) * smooth(dt / 0.14);
    c.save();
    c.translate(x, y);
    c.rotate(i * 3 + dt * (grain(i + 58) * 8 - 4));
    c.scale(r * (0.07 + 0.93 * Math.abs(Math.cos(dt * 4.8 + i))), r);
    const g = c.createLinearGradient(-0.8, -0.5, 0.6, 0.75);
    g.addColorStop(0, "#ffe5d2");
    g.addColorStop(0.48, i % 4 ? "#ff96a4" : "#ffcf67");
    g.addColorStop(1, i % 4 ? "#ab2751" : "#c5761a");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 1);
    c.bezierCurveTo(-0.5, 0.8, -1.5, -1, 0.04, -0.87);
    c.bezierCurveTo(1.2, -1, 0.84, 0.47, 0, 1);
    c.fill();
    c.restore();
  }
}
export function animateLake(canvas: HTMLCanvasElement, onPhase: (next: Phase) => void) {
  const c = canvas.getContext("2d");
  if (!c) return null;
  const flower = prepareBloom();
  const pool = new Image(),
    portrait = new Image();
  pool.src = art.pool;
  portrait.src = art.portrait;
  let wand: ReturnType<typeof prepareWand> | undefined;
  const ready = Promise.all([flower.ready, pool.decode(), portrait.decode()]).then(() => {
    wand = prepareWand(pool);
  });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let phase: Phase = "pool",
    start = 0,
    raf = 0,
    last = -Infinity,
    stopped = false,
    visible = true;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const pixel = Math.min(devicePixelRatio || 1, 2.25, height / h);
    canvas.width = Math.round(w * pixel);
    canvas.height = Math.round(h * pixel);
    const s = canvas.height / height;
    c!.setTransform(s, 0, 0, s, (canvas.width - width * s) * 0.5, 0);
  }
  const observer = new ResizeObserver(() => {
    resize();
    resume();
  });
  observer.observe(canvas);
  resize();
  function change(next: Phase) {
    if (phase === next) return;
    phase = next;
    onPhase(next);
  }
  function draw(now: number) {
    if (stopped || !c) return;
    const moving = phase !== "pool" && phase !== "portrait";
    if (!reduce.matches) raf = requestAnimationFrame(draw);
    if (!moving && now - last < 32) return;
    const elapsed = (now - start) / 1000;
    // Both reveals share a clock. If a petal sheet is late, the portrait waits too.
    if (moving && !reduce.matches && elapsed < bloomDuration && !flower.available(elapsed)) {
      if (Number.isFinite(last)) start += Math.max(0, now - last);
      last = now;
      return;
    }
    if (moving) {
      if (reduce.matches || elapsed >= finishAt) change("portrait");
      else if (elapsed >= portraitAt) change("petals");
      else if (elapsed >= bloomDuration) change("lotus");
    }
    last = now;
    c.clearRect(0, 0, width, height);
    const clock = now / 1000;
    if (phase === "pool" || phase === "portrait") {
      if (!reduce.matches) atmosphere(c, phase, clock);
      return;
    }
    const t = Math.min(elapsed, bloomDuration);
    wand?.(c, t);
    atmosphere(c, "lotus", clock);
    if (t < 1.95) impact(c, t);
    if (t > 0.96) {
      for (let j = 0; j < 4; j++) {
        const f = (clock * 0.38 + j / 4) % 1;
        water(
          c,
          464,
          1204,
          124 + f * 339,
          0.82 * Math.sin(f * Math.PI) * smooth((t - 0.96) * 1.6),
          0.135,
        );
      }
      glow(c, 464, 1206, 270, smooth((t - 0.96) * 1.6) * 0.19);
    }
    flower.draw(c, t, clock);
    if (t > 1.04) {
      const radius = 120 + 213 * smooth((t - 2.31) / 2.6);
      const alpha = smooth((t - 1.04) / 0.42);
      water(c, 464, 1205, radius + 10 * Math.cos(clock * 2.2), 0.77 * alpha, 0.12);
      water(c, 464, 1205, radius + 36 + 10 * Math.cos(clock * 2.2), 0.48 * alpha, 0.13);
      for (let j = 0; j < 42; j++) {
        const age = t - 1.09 - grain(660 + j) * 4.86;
        if (age < 0 || age > 1.28) continue;
        const x = 464 + Math.sin(2.4 * j + age * 0.48) * radius;
        const y = 1202 - age * (179 + grain(j + 992) * 232);
        const flash = Math.sin((age / 1.28) * Math.PI);
        glow(c, x, y, 12, flash * 0.6);
        star(c, x, y, flash * (3 + 4 * grain(j)));
      }
      if (t >= bloomDuration - 0.32) {
        const bob = Math.sin(clock * 1.85) * 2.4;
        const glint = Math.max(0, Math.cos(clock * 2.3)) ** 8;
        glow(c, 536, 903 + bob, 61, 0.73 * glint);
        star(c, 536, 903 + bob, 34 * glint);
        star(c, 355, 914 + bob, 18 * Math.max(0, Math.sin(clock * 2.3)) ** 8);
      }
    }
    if (phase === "petals") {
      const time = elapsed - portraitAt;
      reveal(c, portrait, (time - 0.045) / 1.45);
      shower(c, time);
    }
  }
  function resume() {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden || stopped) return;
    last = -Infinity;
    raf = requestAnimationFrame(draw);
  }
  // Let the chapters use the frame budget once the lake has left the screen.
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  viewport.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  reduce.addEventListener("change", resume);
  resume();
  return {
    ready,
    reset(to: "pool" | "portrait") {
      change(to);
      resume();
    },
    play() {
      if (phase !== "pool") return;
      start = performance.now();
      change(reduce.matches ? "portrait" : "ripples");
      resume();
    },
    destroy() {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reduce.removeEventListener("change", resume);
    },
  };
}

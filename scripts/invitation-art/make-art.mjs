// Draws the cover artwork of the code-drawn designs (Patang, Rangoli, Akash Deep) and writes it
// to public/images/invitation-templates/scenes as WebP.
// Usage, from apnaite-web: node scripts/invitation-art/make-art.mjs [design id]
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const only = process.argv[2];

const W = 941;
const H = 1672;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Math.round(n * 10) / 10;

const grain = (tint, alpha = 0.07) => `
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/>
    <feColorMatrix values="0 0 0 0 ${tint[0]}  0 0 0 0 ${tint[1]}  0 0 0 0 ${tint[2]}  0 0 0 ${alpha * 2} -${alpha * 0.6}"/>
  </filter>
  <filter id="wash" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="3" seed="11"/>
    <feColorMatrix values="0 0 0 0 ${tint[0]}  0 0 0 0 ${tint[1]}  0 0 0 0 ${tint[2]}  0 0 0 0.9 -0.36"/>
  </filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="hair" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2"/></filter>`;
const texture = `<rect width="${W}" height="${H}" filter="url(#wash)" opacity="0.5"/><rect width="${W}" height="${H}" filter="url(#grain)"/>`;

/* ------------------------------------------------------------------ Patang */

function kite(x, y, size, rot, a, b, tail = true) {
  const w = size * 0.62;
  const h = size;
  const tailPath = `M0 ${f(h * 0.9)} q ${f(size * 0.25)} ${f(size * 0.35)} 0 ${f(size * 0.7)} t 0 ${f(size * 0.7)}`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    ${tail ? `<path d="${tailPath}" fill="none" stroke="${b}" stroke-width="${f(Math.max(1.2, size * 0.035))}" stroke-linecap="round" opacity=".85"/>` : ""}
    <path d="M0 ${-h} L${f(w)} ${f(-h * 0.12)} L0 ${f(h * 0.9)} L${f(-w)} ${f(-h * 0.12)}Z" fill="${a}"/>
    <path d="M0 ${-h} L${f(w)} ${f(-h * 0.12)} L0 ${f(h * 0.9)}Z" fill="${b}"/>
    <path d="M0 ${-h} V${f(h * 0.9)} M${f(-w)} ${f(-h * 0.12)} Q0 ${f(-h * 0.5)} ${f(w)} ${f(-h * 0.12)}" fill="none" stroke="#fff8e6" stroke-width="${f(Math.max(0.8, size * 0.02))}" opacity=".7"/>
  </g>`;
}

function skyline(seed, baseY, minH, maxH, fill, lit, detail) {
  const r = rng(seed);
  let x = -20;
  let out = "";
  let windows = "";
  while (x < W + 20) {
    const w = 46 + r() * 78;
    const h = minH + r() * (maxH - minH);
    const top = baseY - h;
    const kind = r();
    out += `<rect x="${f(x)}" y="${f(top)}" width="${f(w + 1)}" height="${f(H - top)}"/>`;
    if (kind < 0.3) {
      // Dome on a drum, with a finial.
      const cx = x + w / 2;
      const dr = w * 0.3;
      out += `<path d="M${f(cx - dr)} ${f(top)} C${f(cx - dr * 1.25)} ${f(top - dr * 1.1)} ${f(cx - dr * 0.4)} ${f(top - dr * 1.5)} ${f(cx)} ${f(top - dr * 1.9)} C${f(cx + dr * 0.4)} ${f(top - dr * 1.5)} ${f(cx + dr * 1.25)} ${f(top - dr * 1.1)} ${f(cx + dr)} ${f(top)}Z"/>`;
      out += `<rect x="${f(cx - 1.2)}" y="${f(top - dr * 2.4)}" width="2.4" height="${f(dr * 0.6)}"/>`;
    } else if (kind < 0.55) {
      // Chhatri: a small pavilion on the roof.
      const cx = x + w * (0.3 + r() * 0.4);
      const cw = 22 + r() * 10;
      out += `<rect x="${f(cx - cw / 2)}" y="${f(top - cw * 0.9)}" width="3" height="${f(cw * 0.9)}"/><rect x="${f(cx + cw / 2 - 3)}" y="${f(top - cw * 0.9)}" width="3" height="${f(cw * 0.9)}"/>`;
      out += `<path d="M${f(cx - cw * 0.7)} ${f(top - cw * 0.9)} Q${f(cx)} ${f(top - cw * 2.1)} ${f(cx + cw * 0.7)} ${f(top - cw * 0.9)}Z"/>`;
    } else if (kind < 0.8) {
      // Parapet.
      for (let px = x; px < x + w - 6; px += 14)
        out += `<path d="M${f(px)} ${f(top)} v-7 q5 -7 10 0 v7Z"/>`;
    }
    if (detail) {
      const cols = Math.max(1, Math.floor(w / 26));
      const rows = Math.max(1, Math.floor(h / 46));
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          if (r() < 0.45) continue;
          const wx = x + 9 + i * ((w - 14) / cols);
          const wy = top + 16 + j * 44;
          windows += `<path d="M${f(wx)} ${f(wy + 22)} v-13 q5.5 -9 11 0 v13Z" fill="${lit}" opacity="${f(0.35 + r() * 0.5)}"/>`;
        }
    }
    x += w;
  }
  return `<g fill="${fill}">${out}</g>${windows}`;
}

function patang() {
  const r = rng(21);
  const colours = [
    ["#e64980", "#c2255c"],
    ["#ffa94d", "#f76707"],
    ["#22b8cf", "#0c8599"],
    ["#ffd43b", "#f59f00"],
    ["#9775fa", "#6741d9"],
    ["#69db7c", "#2f9e44"],
  ];
  // Kites that are part of the painting. They keep clear of the middle, where the names sit.
  const spots = [
    [118, 150, 34, -18],
    [300, 92, 22, 14],
    [640, 70, 18, -10],
    [820, 240, 30, 22],
    [66, 420, 20, 16],
    [884, 560, 17, -20],
    [50, 820, 14, 12],
    [900, 900, 13, -14],
    [150, 1130, 15, 20],
    [770, 1160, 16, -16],
    [520, 1210, 10, 8],
    [330, 1240, 9, -12],
  ];
  let kites = "";
  let strings = "";
  spots.forEach(([x, y, size, rot], i) => {
    const [a, b] = colours[i % colours.length];
    const fx = 60 + r() * (W - 120);
    const fy = 1400 + r() * 60;
    strings += `<path d="M${x} ${y + size * 0.3} Q${f((x + fx) / 2 + (r() - 0.5) * 120)} ${f((y + fy) / 2 + 160)} ${f(fx)} ${f(fy)}" fill="none" stroke="#7a3550" stroke-width=".8" opacity=".28"/>`;
    kites += kite(x, y, size, rot, a, b);
  });
  let clouds = "";
  [
    [190, 250, 1.2],
    [720, 170, 1],
    [840, 420, 0.8],
    [110, 640, 0.7],
    [760, 1010, 1.1],
    [220, 1060, 0.9],
  ].forEach(([x, y, s]) => {
    clouds += `<g transform="translate(${x} ${y}) scale(${s})" fill="#fffaf0" opacity=".62" filter="url(#soft)"><ellipse rx="120" ry="20"/><ellipse cx="-40" cy="-16" rx="52" ry="22"/><ellipse cx="34" cy="-22" rx="60" ry="26"/></g>`;
  });
  let birds = "";
  [
    [600, 330, 1],
    [640, 350, 0.7],
    [570, 362, 0.6],
    [250, 520, 0.8],
  ].forEach(([x, y, s]) => {
    birds += `<path transform="translate(${x} ${y}) scale(${s})" d="M-12 0 q6 -8 12 0 q6 -8 12 0" fill="none" stroke="#8a4a64" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
  });
  // Bunting between the nearest rooftops.
  let bunting = "";
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const x = 40 + t * 860;
    const y = 1452 + Math.sin(t * Math.PI) * 34 + Math.sin(t * Math.PI * 3) * 6;
    const [a] = colours[i % colours.length];
    bunting += `<path d="M${f(x - 9)} ${f(y)} h18 l-9 22Z" fill="${a}" opacity=".92"/>`;
  }
  // People on the roofs, each with a string in hand.
  let people = "";
  [
    [150, 1492, 1],
    [196, 1496, 0.8],
    [468, 1512, 0.95],
    [712, 1486, 1],
    [752, 1490, 0.72],
  ].forEach(([x, y, s]) => {
    people += `<g transform="translate(${x} ${y}) scale(${s})" fill="#4a1d3f"><circle cy="-36" r="7"/><path d="M-8 0 q-2 -26 8 -28 q10 2 8 28Z"/><path d="M5 -24 l15 -17" stroke="#4a1d3f" stroke-width="4" stroke-linecap="round"/></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    ${grain([0.75, 0.42, 0.36])}
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#79c2d2"/><stop offset=".2" stop-color="#b3dcd6"/><stop offset=".42" stop-color="#f6ecd0"/>
      <stop offset=".62" stop-color="#fde1b6"/><stop offset=".76" stop-color="#fbbf94"/><stop offset=".88" stop-color="#f3988a"/><stop offset="1" stop-color="#e17c84"/>
    </linearGradient>
    <radialGradient id="sun"><stop stop-color="#fffdf0"/><stop offset=".3" stop-color="#fff3c8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient>
    <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#f3988a" stop-opacity="0"/><stop offset="1" stop-color="#f7b59a" stop-opacity=".55"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="470" cy="1300" r="330" fill="url(#sun)"/>
  <circle cx="470" cy="1300" r="92" fill="#fff8dc" opacity=".92"/>
  ${clouds}${birds}
  ${strings}
  ${skyline(5, 1420, 70, 190, "#eba592", "#fff", false)}
  <rect y="1200" width="${W}" height="230" fill="url(#haze)"/>
  ${skyline(9, 1500, 60, 170, "#cf6c77", "#ffe3b0", true)}
  ${kites}
  ${skyline(14, 1640, 90, 170, "#7e2f57", "#ffd59a", true)}
  ${bunting}
  <path d="M40 1452 Q470 1530 900 1452" fill="none" stroke="#5b2146" stroke-width="1.4" opacity=".6"/>
  ${people}
  ${texture}
</svg>`;
}

/* ----------------------------------------------------------------- Rangoli */

function marigold(x, y, rad, tone = 0) {
  const core = ["#f76707", "#f59f00", "#fab005"][tone % 3];
  const edge = ["#ffa94d", "#ffd43b", "#ffe066"][tone % 3];
  let petals = "";
  for (let ring = 0; ring < 3; ring++) {
    const n = 12 - ring * 3;
    const rr = rad * (1 - ring * 0.27);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.4;
      petals += `<circle cx="${f(Math.cos(a) * rr * 0.72)}" cy="${f(Math.sin(a) * rr * 0.72)}" r="${f(rr * 0.36)}" fill="${ring % 2 ? core : edge}" stroke="#c2530b" stroke-width=".5" stroke-opacity=".35"/>`;
    }
  }
  return `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(rad)}" fill="${core}"/>${petals}<circle r="${f(rad * 0.2)}" fill="#e8590c"/></g>`;
}
const leaf = (x, y, len, rot, fill = "#2f9e44") =>
  `<path transform="translate(${f(x)} ${f(y)}) rotate(${rot})" d="M0 0 C${f(len * 0.32)} ${f(len * 0.3)} ${f(len * 0.26)} ${f(len * 0.8)} 0 ${len} C${f(-len * 0.26)} ${f(len * 0.8)} ${f(-len * 0.32)} ${f(len * 0.3)} 0 0Z" fill="${fill}"/><path transform="translate(${f(x)} ${f(y)}) rotate(${rot})" d="M0 4 V${f(len - 6)}" stroke="#1b6b2c" stroke-width="1" opacity=".6"/>`;

function petalRing(n, r1, r2, w, fill, stroke, rot = 0, sw = 2) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360 + rot;
    out += `<path transform="rotate(${f(a)})" d="M0 ${-r1} C${f(w)} ${f(-r1 - (r2 - r1) * 0.3)} ${f(w * 0.9)} ${f(-r2 + (r2 - r1) * 0.28)} 0 ${-r2} C${f(-w * 0.9)} ${f(-r2 + (r2 - r1) * 0.28)} ${f(-w)} ${f(-r1 - (r2 - r1) * 0.3)} 0 ${-r1}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  }
  return out;
}
function dotRing(n, rad, size, fill, rot = 0) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = ((i / n) * 360 + rot) * (Math.PI / 180);
    out += `<circle cx="${f(Math.sin(a) * rad)}" cy="${f(-Math.cos(a) * rad)}" r="${size}" fill="${fill}"/>`;
  }
  return out;
}
function diya(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <circle cy="-30" r="70" fill="url(#flameGlow)"/>
    <path d="M-46 0 Q0 16 46 0 Q30 44 0 44 Q-30 44 -46 0Z" fill="#b5471b"/>
    <path d="M-46 0 Q0 16 46 0 Q0 -8 -46 0Z" fill="#7c2d12"/>
    <path d="M-36 14 Q0 30 36 14" fill="none" stroke="#ffd08a" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/>
    <path d="M0 2 C-16 -12 4 -30 2 -50 C14 -30 18 -10 0 2Z" fill="#ffb02e"/>
    <path d="M0 0 C-7 -8 2 -18 2 -30 C8 -18 9 -6 0 0Z" fill="#fff8d6"/>
  </g>`;
}

function rangoli() {
  const r = rng(8);
  // Toran: three swags of marigolds with mango leaves, and strings that hang from it.
  let toran = "";
  const swags = [
    [-40, 320],
    [320, 621],
    [621, 981],
  ];
  swags.forEach(([x0, x1], s) => {
    const n = 13;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = 44 + Math.sin(t * Math.PI) * 78;
      if (i % 2 === 0) toran += leaf(x, y + 10, 62, (t - 0.5) * -26, i % 4 ? "#37b24d" : "#2b8a3e");
    }
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = 44 + Math.sin(t * Math.PI) * 78;
      toran += marigold(x, y, 19, i + s);
    }
  });
  const hang = (x, top, count, big) => {
    let out = `<path d="M${x} ${top} V${top + count * (big * 1.75) + 30}" stroke="#a8641a" stroke-width="1.5"/>`;
    for (let i = 0; i < count; i++)
      out += marigold(x, top + 20 + i * big * 1.75, big - i * 0.35, i);
    const end = top + 20 + count * big * 1.75;
    out +=
      leaf(x, end - 10, 44, 0, "#2b8a3e") +
      leaf(x, end - 10, 36, 28, "#37b24d") +
      leaf(x, end - 10, 36, -28, "#37b24d");
    return out;
  };
  const strings =
    hang(54, 60, 12, 17) +
    hang(887, 60, 12, 17) +
    hang(146, 100, 7, 14) +
    hang(795, 100, 7, 14) +
    hang(320, 50, 4, 13) +
    hang(621, 50, 4, 13);

  // The floor rangoli: half of it shows above the bottom edge.
  const mandala = `<g transform="translate(470 1700)">
    <circle r="470" fill="#fff" opacity=".5"/>
    ${petalRing(18, 330, 462, 62, "#0b7285", "#fff7e0", 0, 3)}
    ${petalRing(18, 330, 430, 40, "#15aabf", "none", 0)}
    ${dotRing(18, 474, 9, "#e64980", 10)}
    ${petalRing(14, 220, 352, 62, "#e64980", "#fff7e0", 12.8, 3)}
    ${petalRing(14, 226, 318, 36, "#f783ac", "none", 12.8)}
    ${petalRing(12, 120, 250, 56, "#f59f00", "#fff7e0", 0, 3)}
    ${petalRing(12, 126, 214, 30, "#ffd43b", "none", 0)}
    <circle r="126" fill="#c2255c" stroke="#fff7e0" stroke-width="3"/>
    ${dotRing(16, 100, 8, "#fff7e0")}
  </g>`;
  let petals = "";
  for (let i = 0; i < 46; i++) {
    const x = r() * W;
    const y = 1180 + r() * 420;
    if (Math.abs(x - 470) < 250 && y > 1250) continue;
    const s = 7 + r() * 9;
    petals += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * 0.45)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${["#f59f00", "#ffd43b", "#f76707", "#e64980"][i % 4]}" opacity="${f(0.5 + r() * 0.45)}"/>`;
  }
  // Corner fans in the upper frame keep the page from feeling empty beside the names.
  const paisley = (x, y, s, flip) =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="none" stroke="#d9952b" stroke-width="2.2" opacity=".5"><path d="M0 0 C40 -60 110 -40 100 20 C92 70 30 80 14 44 C2 16 34 -6 54 10 C68 22 60 44 44 42"/><circle cx="46" cy="24" r="4" fill="#d9952b"/><path d="M-6 6 C-30 -50 20 -110 90 -100" stroke-dasharray="2 9" stroke-linecap="round"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    ${grain([0.72, 0.45, 0.16], 0.06)}
    <radialGradient id="paper" cx="50%" cy="45%" r="75%"><stop stop-color="#fffaea"/><stop offset=".6" stop-color="#fff1d0"/><stop offset="1" stop-color="#f9d99c"/></radialGradient>
    <radialGradient id="flameGlow"><stop stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#f6c66e" stop-opacity="0"/><stop offset="1" stop-color="#f0a742" stop-opacity=".55"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  <rect y="1180" width="${W}" height="492" fill="url(#floor)"/>
  <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="10" fill="none" stroke="#d9952b" stroke-width="2" opacity=".55"/>
  <rect x="38" y="38" width="${W - 76}" height="${H - 76}" rx="6" fill="none" stroke="#d9952b" stroke-width="1" opacity=".5"/>
  ${paisley(250, 1010, 0.9, false)}${paisley(691, 1010, 0.9, true)}
  ${petals}
  ${mandala}
  ${diya(120, 1420, 1)}${diya(821, 1420, 1)}${diya(250, 1560, 0.85)}${diya(691, 1560, 0.85)}${diya(60, 1590, 0.75)}${diya(881, 1590, 0.75)}
  ${strings}
  <path d="M-40 44 Q140 205 320 44 Q470 205 621 44 Q801 205 981 44" fill="none" stroke="#a8641a" stroke-width="2"/>
  ${toran}
  ${texture}
</svg>`;
}

/* -------------------------------------------------------------- Akash Deep */

function lantern(x, y, s, rot = 0, glow = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(s)})">
    <circle r="150" fill="url(#lanternGlow)" opacity="${glow}"/>
    <path d="M-30 44 L30 44 L46 -8 Q50 -52 0 -54 Q-50 -52 -46 -8Z" fill="url(#lanternPaper)"/>
    <path d="M-30 44 L30 44 L46 -8 Q50 -52 0 -54 Q-50 -52 -46 -8Z" fill="none" stroke="#ffe7b0" stroke-width="1.5" opacity=".6"/>
    <path d="M-16 44 L-24 -20 Q-24 -50 0 -54 M16 44 L24 -20 Q24 -50 0 -54" fill="none" stroke="#b6451c" stroke-width="1.5" opacity=".35"/>
    <ellipse cy="44" rx="30" ry="5" fill="#7a2c10"/>
    <ellipse cy="38" rx="14" ry="12" fill="#fff6cf" opacity=".9"/>
  </g>`;
}

function akash() {
  const r = rng(33);
  let stars = "";
  for (let i = 0; i < 170; i++) {
    const y = r() * 1050;
    stars += `<circle cx="${f(r() * W)}" cy="${f(y)}" r="${f(0.6 + r() * 1.5)}" fill="#fff8e7" opacity="${f((0.25 + r() * 0.7) * (1 - y / 1400))}"/>`;
  }
  const horizon = 1330;
  // Hills as two soft ridges.
  const ridge = (seed, base, amp, fill) => {
    const q = rng(seed);
    let d = `M0 ${horizon + 2} L0 ${base}`;
    for (let x = 0; x <= W; x += 47)
      d += ` L${x} ${f(base - amp * (0.4 + 0.6 * Math.sin(x / 150 + seed) ** 2) - q() * 14)}`;
    return `<path d="${d} L${W} ${horizon + 2}Z" fill="${fill}"/>`;
  };
  // A palace on the far shore, its windows lit.
  const palaceParts = [];
  const lit = [];
  const block = (x, w, h, dome) => {
    const top = horizon - h;
    palaceParts.push(`<rect x="${x}" y="${top}" width="${w}" height="${h + 2}"/>`);
    if (dome) {
      const cx = x + w / 2;
      const dr = w * 0.34;
      palaceParts.push(
        `<path d="M${f(cx - dr)} ${top} C${f(cx - dr * 1.3)} ${f(top - dr)} ${f(cx - dr * 0.4)} ${f(top - dr * 1.5)} ${cx} ${f(top - dr * 2)} C${f(cx + dr * 0.4)} ${f(top - dr * 1.5)} ${f(cx + dr * 1.3)} ${f(top - dr)} ${f(cx + dr)} ${top}Z"/><rect x="${f(cx - 1.5)}" y="${f(top - dr * 2.6)}" width="3" height="${f(dr * 0.7)}"/>`,
      );
    }
    for (let wx = x + 10; wx < x + w - 12; wx += 20)
      for (let wy = top + 14; wy < horizon - 22; wy += 30)
        if (r() > 0.25)
          lit.push(
            `<path d="M${f(wx)} ${f(wy + 16)} v-10 q4 -7 8 0 v10Z" fill="#ffcf85" opacity="${f(0.55 + r() * 0.45)}"/>`,
          );
  };
  block(560, 50, 70, true);
  block(610, 120, 104, false);
  block(640, 60, 138, true);
  block(730, 56, 82, true);
  block(786, 96, 60, false);
  block(820, 40, 96, true);
  const palace = `<g fill="#0a2233">${palaceParts.join("")}</g>${lit.join("")}`;
  const reflection = `<g transform="translate(0 ${horizon * 2}) scale(1 -1)" opacity=".5" filter="url(#hair)"><g fill="#0a2233">${palaceParts.join("")}</g>${lit.join("")}</g>`;

  let ripples = "";
  for (let i = 0; i < 70; i++) {
    const y = horizon + 8 + r() ** 1.5 * 330;
    const depth = (y - horizon) / 340;
    const w = 20 + r() * 110 * (0.4 + depth);
    const x = r() * W;
    const warm = Math.abs(x - 470) < 200;
    ripples += `<path d="M${f(x)} ${f(y)} h${f(w)}" stroke="${warm ? "#ffc98f" : "#9fd3d6"}" stroke-width="${f(0.8 + depth * 1.6)}" stroke-linecap="round" opacity="${f(0.12 + r() * 0.3)}"/>`;
  }
  // Lanterns already in the sky: small near the horizon, larger overhead, none behind the names.
  const flock = [
    [130, 170, 0.95, -6],
    [330, 110, 0.6, 5],
    [700, 236, 0.7, -4],
    [800, 130, 1.05, 7],
    [70, 520, 0.6, 6],
    [880, 480, 0.7, -5],
    [40, 860, 0.45, -4],
    [905, 800, 0.5, 5],
    [150, 1090, 0.42, 4],
    [300, 1180, 0.3, -3],
    [430, 1230, 0.22, 2],
    [520, 1150, 0.26, -5],
    [700, 1120, 0.36, 5],
    [820, 1050, 0.46, -6],
    [240, 1250, 0.18, 3],
    [610, 1250, 0.17, -2],
    [380, 1100, 0.2, 4],
  ];
  let lanterns = "";
  let glints = "";
  flock.forEach(([x, y, s, rot]) => {
    lanterns += lantern(x, y, s, rot, s < 0.3 ? 0.6 : 0.9);
    const ry = horizon + (horizon - y) * 0.16 + 14;
    glints += `<ellipse cx="${x}" cy="${f(ry)}" rx="${f(26 * s + 5)}" ry="${f(5 * s + 1.5)}" fill="#ffb866" opacity="${f(0.2 + s * 0.3)}" filter="url(#hair)"/>`;
  });
  // Reeds and lotus leaves in the near water.
  let reeds = "";
  const reed = (x, h, lean) =>
    `<path d="M${x} ${H} Q${f(x + lean * 0.4)} ${f(H - h * 0.6)} ${f(x + lean)} ${f(H - h)}" fill="none" stroke="#061622" stroke-width="${f(2 + r() * 3)}" stroke-linecap="round"/><ellipse cx="${f(x + lean)}" cy="${f(H - h - 12)}" rx="5" ry="18" fill="#061622" transform="rotate(${f(lean * 0.25)} ${f(x + lean)} ${f(H - h)})"/>`;
  for (let i = 0; i < 13; i++) reeds += reed(10 + r() * 210, 110 + r() * 230, -30 + r() * 80);
  for (let i = 0; i < 13; i++) reeds += reed(W - 10 - r() * 210, 110 + r() * 230, -50 + r() * 80);
  const pad = (x, y, rx) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${f(rx * 0.26)}" fill="#0d3040"/><path d="M${x} ${y} l${f(rx * 0.9)} ${f(-rx * 0.1)}" stroke="#061622" stroke-width="2"/>`;
  const floating = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="26" rx="60" ry="9" fill="#ffb866" opacity=".3" filter="url(#hair)"/><circle cy="-14" r="46" fill="url(#lanternGlow)"/><path d="M-22 0 Q0 9 22 0 Q14 18 0 18 Q-14 18 -22 0Z" fill="#8a3414"/><path d="M0 0 C-7 -8 2 -16 1 -26 C8 -16 9 -6 0 0Z" fill="#ffe9a8"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    ${grain([0.1, 0.22, 0.3], 0.08)}
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#071a2f"/><stop offset=".3" stop-color="#0d2c44"/><stop offset=".64" stop-color="#17455a"/>
      <stop offset=".84" stop-color="#2c5566"/><stop offset=".915" stop-color="#84706f"/><stop offset=".96" stop-color="#e59a68"/><stop offset="1" stop-color="#ffc98a"/>
    </linearGradient>
    <linearGradient id="lake" x2="0" y2="1">
      <stop stop-color="#e39a6c"/><stop offset=".08" stop-color="#8f7474"/><stop offset=".3" stop-color="#215064"/><stop offset=".7" stop-color="#0c2a3c"/><stop offset="1" stop-color="#06182a"/>
    </linearGradient>
    <radialGradient id="lanternGlow"><stop stop-color="#ffb24d" stop-opacity=".55"/><stop offset=".35" stop-color="#ff9a3d" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient>
    <linearGradient id="lanternPaper" x2="0" y2="1"><stop stop-color="#e2622b"/><stop offset=".55" stop-color="#f79a3e"/><stop offset="1" stop-color="#ffe49a"/></linearGradient>
    <radialGradient id="dusk" cx="50%" cy="100%" r="100%"><stop stop-color="#ffd59a" stop-opacity=".5"/><stop offset=".6" stop-color="#ffd59a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${horizon}" fill="url(#sky)"/>
  ${stars}
  <rect y="${horizon - 210}" width="${W}" height="210" fill="url(#dusk)" opacity=".7"/>
  ${ridge(2, 1300, 70, "#2a5263")}
  ${ridge(5, 1318, 44, "#143546")}
  ${palace}
  <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#lake)"/>
  ${reflection}
  <ellipse cx="470" cy="${horizon + 60}" rx="210" ry="130" fill="#ffc98a" opacity=".22" filter="url(#softer)"/>
  ${ripples}
  ${glints}
  ${lanterns}
  ${pad(250, 1540, 70)}${pad(690, 1590, 90)}${pad(420, 1630, 60)}${pad(120, 1610, 54)}
  ${floating(330, 1470, 0.9)}${floating(610, 1500, 0.8)}${floating(470, 1575, 1.05)}${floating(790, 1440, 0.6)}${floating(170, 1430, 0.55)}
  ${reeds}
  ${texture}
</svg>`;
}

const designs = { "patang-sky": patang, "rangoli-aangan": rangoli, "akash-deep": akash };

const out = path.join(web, "public/images/invitation-templates/scenes");
for (const [id, draw] of Object.entries(designs)) {
  if (only && only !== id) continue;
  await sharp(Buffer.from(draw()), { density: 72 })
    .webp({ quality: 88 })
    .toFile(path.join(out, id + ".webp"));
  console.log("wrote", id);
}

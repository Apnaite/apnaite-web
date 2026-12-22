const M = Math.max,
  T = Math.PI * 2;
const cap = (q) => Math.max(0, Math.min(1, q));
export function brushes(c, Path2D) {
  const ink = (p, f, s, w = 1) => {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke(p);
    }
    return p;
  };
  const path = (d, ...a) => ink(new Path2D(d), ...a);
  const line = (x, y, u, v, s, w = 1) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke();
  };
  const dot = (x, y, r, f, h = r, s, l = 1, z = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, M(0, r), M(0, h), z, 0, T);
    return ink(p, f, s, l);
  };
  const gradient = (a, b, x, y, ...colors) => {
    const g = c.createLinearGradient(a, b, x, y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const glow = (x, y, r, col, strength = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.save();
    c.globalAlpha *= cap(strength);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  };
  const alpha = (a, fn) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= cap(a);
    fn();
    c.restore();
  };
  const text = (str, x, y, size, font, fill, width = 550, sp = 0) => {
    c.save();
    c.font = size + 'px "' + font + '"';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.letterSpacing = sp + "px";
    c.fillStyle = fill;
    c.fillText(str, x, y, width);
    c.restore();
  };
  return { ink, path, line, dot, gradient, glow, alpha, text };
}

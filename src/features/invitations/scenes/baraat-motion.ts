// A painted procession in miniature. Cache the textile patterns and faces,
// then move the legs, trunk, pennants and musicians with the passing ground.
type Pen = CanvasRenderingContext2D;
const ink = "#713326",
  ivory = "#fff0bf",
  gold = "#edab43",
  vermilion = "#bb3523",
  jade = "#22605c";

function detail(c: Pen, outline: string, color: string, stroke = ink) {
  const shape = new Path2D(outline);
  c.fillStyle = color;
  c.fill(shape);
  c.strokeStyle = stroke;
  c.stroke(shape);
}

function elephant() {
  const paper = document.createElement("canvas");
  paper.width = 360;
  paper.height = 330;
  const c = paper.getContext("2d")!;
  c.setTransform(3, 0, 0, 3, 150, 330);
  c.lineWidth = 0.9;
  c.lineJoin = "round";
  // Indigo hide, forehead paint, ear and upward-curving tusk.
  detail(
    c,
    "M-39 -29Q-43 -64 -7 -64L26 -62Q43 -77 53 -57L56 -35L43 -38L30 -29Q1 -14 -27 -22L-36 -18Z",
    "#677075",
  );
  detail(c, "M28 -55Q12 -62 19 -44L27 -34Q39 -43 28 -55", "#92867d");
  detail(c, "M42 -39Q60 -37 66 -48Q64 -35 46 -34Z", ivory);
  detail(c, "M30 -63Q45 -74 54 -56L46 -53Z", vermilion, gold);
  detail(c, "M33 -59L39 -49L42 -59Z", gold);
  detail(c, "M43 -49Q46 -52 49 -49Q47 -45 43 -49", ink);
  // Chhatri with scalloped valance and two carved posts.
  for (const side of [-1, 1]) {
    const x = -7 + side * 19;
    c.fillStyle = ink;
    c.fillRect(x - 1.7, -81, 3.4, 25);
    c.fillStyle = gold;
    c.fillRect(x - 0.9, -81, 1.8, 25);
  }
  detail(c, "M-33 -81Q-32 -93 -12 -97L-7 -103L-2 -97Q17 -93 19 -81Z", vermilion);
  detail(c, "M-26 -81Q-22 -91 -7 -98Q7 -92 12 -81L5 -81Q3 -91 -7 -98Q-16 -92 -19 -81Z", gold);
  detail(c, "M-33 -81H19Q13 -72 6 -79Q0 -72 -7 -79Q-13 -72 -20 -79Q-28 -71 -33 -81", jade, gold);
  detail(c, "M-10 -101L-7 -108L-4 -101Z", gold);
  // The rider, embroidered saddlecloth and its gold fringe.
  detail(c, "M-16 -59L-14 -68Q-13 -72 -8 -73Q0 -71 0 -59Z", ivory);
  detail(c, "M-11 -74Q-6 -78 -3 -72L-5 -68L-11 -69Z", "#bb673d");
  detail(c, "M-14 -72Q-14 -81 -4 -77L-2 -73Z", vermilion);
  detail(c, "M-31 -62Q-7 -67 17 -62L18 -28L-6 -24L-32 -28Z", vermilion, gold);
  detail(c, "M-26 -58H12V-33L-7 -29L-26 -33Z", jade, ivory);
  detail(c, "M-21 -45L-7 -57L7 -45L-7 -32Z", vermilion, gold);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(-7, -45);
    c.rotate((i * Math.PI) / 4);
    c.fillStyle = ivory;
    c.beginPath();
    c.ellipse(0, 5, 1.4, 3.5, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = gold;
  for (let i = 0; i < 12; i++) {
    const x = -30 + 4.2 * i;
    c.beginPath();
    c.arc(x, -21 - 0.17 * Math.abs(x + 7), 1.4, 0, Math.PI * 2);
    c.fill();
  }
  return paper;
}
let miniature: HTMLCanvasElement | undefined;

function marcher(c: Pen, phase: number, drummer: boolean) {
  const step = Math.sin(phase);
  c.save();
  c.translate(0, -Math.abs(step) * 1.4);
  c.strokeStyle = ivory;
  c.lineWidth = 3.8;
  c.beginPath();
  c.moveTo(-step * 6, -2);
  c.lineTo(0, -17);
  c.lineTo(step * 6, -2);
  c.stroke();
  c.fillStyle = drummer ? jade : vermilion;
  c.beginPath();
  c.moveTo(-4, -34);
  c.lineTo(4, -34);
  c.lineTo(8, -12);
  c.lineTo(-9, -13);
  c.fill();
  c.fillStyle = gold;
  c.fillRect(-7, -15, 14, 2);
  c.fillStyle = "#894129";
  c.beginPath();
  c.arc(1, -36, 4.6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = drummer ? vermilion : gold;
  c.beginPath();
  c.ellipse(0, -40, 6.8, 3.8, -0.17, 0, Math.PI * 2);
  c.fill();
  if (drummer) {
    c.translate(6, -21);
    c.rotate(step * 0.11);
    c.fillStyle = vermilion;
    c.fillRect(-10, -5, 19, 10);
    c.lineWidth = 1;
    c.strokeStyle = ivory;
    c.strokeRect(-10, -5, 19, 10);
    c.beginPath();
    c.moveTo(-9, -5);
    c.lineTo(-4, 5);
    c.lineTo(1, -5);
    c.lineTo(6, 5);
    c.moveTo(7, -14 - step * 7);
    c.lineTo(2, -6);
    c.stroke();
  } else {
    c.translate(7, -26);
    c.rotate(0.05 * step);
    c.fillStyle = ink;
    c.fillRect(0, -42, 1.7, 58);
    c.fillStyle = jade;
    c.beginPath();
    c.moveTo(0, -41);
    c.quadraticCurveTo(-10, -38, -21, -35 + 2 * step);
    c.lineTo(0, -29);
    c.fill();
    c.fillStyle = gold;
    c.fillRect(-1, -44, 4, 4);
  }
  c.restore();
}

export function paintBaraat(c: Pen, w: number, h: number, t: number, p: number, finish: number) {
  const scale = Math.min(1.27, h / 860, w / 375);
  const spacing = 370;
  const distance = t * 18 + p * 95;
  c.save();
  c.translate(0, h - 8);
  c.scale(scale, scale);
  c.lineCap = "round";
  c.fillStyle = ink;
  c.fillRect(0, 1, w / scale, 8 / scale);
  c.fillStyle = gold;
  c.fillRect(0, 2, w / scale, 2);
  const stride = (distance * Math.PI) / 19;
  for (
    let x =
      w / (2 * scale) + (distance % spacing) - Math.ceil(w / (2 * scale * spacing) + 1) * spacing;
    x < w / scale + 130;
    x += spacing
  ) {
    if (x < -162) continue;
    c.save();
    c.translate(x, 0);
    c.fillStyle = "#5d281742";
    c.beginPath();
    c.ellipse(0, -1, 48, 3, 0, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 1.7;
    c.strokeStyle = ink;
    c.beginPath();
    c.moveTo(-37, -43);
    c.quadraticCurveTo(-47, -28, -52 + 4 * Math.sin(stride), -13);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const phase = stride + i * Math.PI + (i > 1 ? 0.6 : 0);
      const x0 = (i > 1 ? 20 : -30) + (i % 2) * 10;
      const foot = x0 + 6 * Math.sin(phase),
        lift = Math.max(0, Math.cos(phase)) * 4;
      c.beginPath();
      c.moveTo(x0, -26);
      c.lineTo(foot, -6 - lift);
      c.strokeStyle = i % 2 ? "#687072" : "#474954";
      c.lineWidth = 11;
      c.stroke();
      c.fillStyle = gold;
      c.fillRect(foot - 5.5, -7 - lift, 11, 2);
    }
    c.save();
    c.translate(0, -1.25 * Math.sin(stride * 2));
    const reach = 3 * Math.sin(stride * 0.75);
    c.beginPath();
    c.moveTo(51, -40);
    c.bezierCurveTo(56, -17, 46 + reach, -8, 61 + reach, -13);
    c.strokeStyle = "#687072";
    c.lineWidth = 6;
    c.stroke();
    c.drawImage((miniature ??= elephant()), -50, -110, 120, 110);
    c.restore();
    c.translate(-93, 0);
    marcher(c, stride * 1.45, true);
    c.translate(193, 0);
    marcher(c, stride * 1.45 + 2, false);
    c.translate(43, 0);
    marcher(c, stride * 1.45 + 1, true);
    c.restore();
  }
  if (finish > 0) {
    c.globalAlpha = finish;
    c.fillStyle = "#f49937";
    for (let i = 0; i < 32; i++) {
      const age = (t * 0.29 + i * 0.17) % 1;
      const x = ((0.5 + 0.5 * Math.sin(i * 23)) * w) / scale + 12 * Math.sin(i + age * 4);
      c.globalAlpha = finish * Math.sin(age * Math.PI);
      c.beginPath();
      c.ellipse(x, -125 + 122 * age, 3, 1.6, i + age * 7, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

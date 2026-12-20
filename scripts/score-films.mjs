// Original scores. Each phrase lands on an even second for optional scene cuts.
import { spawnSync } from "node:child_process";
const rate = 44100,
  tau = 2 * Math.PI;
for (const coastal of [false, true]) {
  const out = new Float32Array(rate * 32);
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const add = (at, len, tone) => {
    for (let i = 0, start = Math.round(at * rate); i < len * rate && i + start < out.length; i++)
      out[i + start] += tone(i / rate);
  };
  const note = (s, n, len, volume, voice = "pluck") => {
    const f = hz(n) * tau;
    add(s, len, (t) => {
      const a = f * t;
      const fade = Math.min(1, (len - t) * 6);
      if (voice === "pad")
        return (
          volume *
          fade *
          Math.min(1, 3 * t) *
          (Math.sin(a) + 0.44 * Math.sin(a * 1.003) + 0.2 * Math.sin(a * 2))
        );
      if (voice === "wind")
        return (
          volume *
          fade *
          Math.min(1, t * 9) *
          (1 - 0.12 * Math.cos(24 * t)) *
          (Math.sin(a + 0.34 * Math.sin(31 * t) - 2 * Math.exp(-30 * t)) + 0.14 * Math.sin(2 * a))
        );
      return (
        fade *
        volume *
        Math.min(1, t * 130) *
        Math.exp(-t * (coastal ? 3.1 : 2.4)) *
        (Math.sin(a) +
          0.49 * Math.sin(a * 2.002) +
          0.19 * Math.sin(a * 3.01) +
          0.09 * Math.sin(a * 5.02))
      );
    });
  };
  const chords = coastal
    ? [
        [50, 57, 62, 66, 69],
        [45, 52, 61, 64, 69],
        [47, 54, 62, 66, 71],
        [43, 50, 59, 62, 69],
      ]
    : [
        [45, 52, 60, 64, 71],
        [41, 48, 60, 64, 69],
        [43, 50, 59, 62, 67],
        [40, 47, 59, 64, 68],
      ];
  const tune = coastal
    ? [
        [78, 76, 74, 69],
        [73, 76, 81, 76],
        [78, 81, 83, 81],
        [79, 78, 74, 69],
      ]
    : [
        [76, 77, 76, 72],
        [69, 72, 76, 77],
        [79, 77, 74, 71],
        [71, 72, 68, 71],
      ];
  for (let bar = 0; bar < 16; bar++) {
    const s = bar * 2,
      k = bar === 15 ? 0 : bar % 4,
      c = chords[k];
    note(s, c[0] - 12, 2.2, 0.115, "pad");
    for (const p of c.slice(1)) note(s, p, 2.25, 0.035, "pad");
    const arp = coastal ? [1, 3, 4, 2, 4, 3] : [0, 2, 3, 4, 2, 3, 1, 2];
    arp.forEach((j, i) =>
      note(s + (i * 2) / arp.length, c[j] + (bar % 4 === 2 && i === 4 ? 12 : 0), 1.6, 0.125),
    );
    const phrase = bar === 15 ? [coastal ? 74 : 69] : tune[k];
    const beats = coastal ? [0, 0.66, 1, 1.67] : [0, 0.75, 1, 1.5];
    if (bar > 0)
      phrase.forEach((p, i) =>
        note(
          s + beats[i],
          p,
          bar === 15 ? 2 : (beats[i + 1] ?? 2) - beats[i] + 0.12,
          0.092,
          bar < 5 || bar > 11 ? "wind" : "pluck",
        ),
      );
    if (bar % 2 === 0) note(s, c[4] + 12, 2, 0.063);
    if (bar > 1 && bar < 15)
      for (const beat of coastal ? [0, 1, 1.67] : [0, 0.5, 0.875, 1.5, 1.75]) {
        add(
          s + beat,
          0.42,
          (t) =>
            0.16 *
            Math.sin(tau * ((beat === 0 ? 83 : 180) * t - 2.4 * Math.exp(-23 * t))) *
            Math.exp(-t * 13),
        );
      }
  }
  for (const d of [0.188, 0.339, 0.453])
    for (let i = Math.round(d * rate); i < out.length; i++)
      out[i] += out[i - Math.round(d * rate)] * 0.18;
  for (let i = 0; i < out.length; i++)
    out[i] = Math.tanh(out[i] * 1.6) * Math.min(1, (out.length - i) / rate);
  const proc = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "f32le",
      "-ar",
      "44100",
      "-ac",
      "1",
      "-i",
      "pipe:0",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "public/films/" + (coastal ? "lagoon" : "diya") + ".m4a",
    ],
    { input: Buffer.from(out.buffer) },
  );
  if (proc.status !== 0) throw Error(proc.stderr);
}

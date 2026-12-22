import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import { createCanvas, ImageData, GlobalFonts, loadImage, Path2D } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { isAudioUrl, hasMusicCredits } from "@/features/templates/catalogue";
import { art, fonts, timeline, duration, type Film, type FilmTrack, type Draft } from "./story";
import { draw } from "./draw";
import { loadMotion } from "./motion/renderer";

const ffmpeg = process.env.FFMPEG_PATH || ffmpegInstaller.path;
const root = join(/* turbopackIgnore: true */ process.cwd(), "public");
let ready = false;
// Read one frame at a time so memory stays bounded even for longer portrait shots.
async function* decode(
  file: string,
  start: number,
  count: number,
  frameBytes: number,
  signal?: AbortSignal,
) {
  const decoder = spawn(
    /* turbopackIgnore: true */ ffmpeg,
    [
      "-v",
      "error",
      "-ss",
      String(start),
      "-i",
      file,
      "-frames:v",
      String(count),
      "-pix_fmt",
      "rgba",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    { signal, stdio: ["ignore", "pipe", "inherit"] },
  );
  const done = new Promise<number | null>((resolve) => {
    decoder.once("error", () => resolve(null));
    decoder.once("close", resolve);
  });
  const frame = Buffer.allocUnsafe(frameBytes);
  let offset = 0,
    remaining = count;
  try {
    for await (const chunk of decoder.stdout) {
      let pos = 0;
      while (pos < chunk.length) {
        const bytes = Math.min(frameBytes - offset, chunk.length - pos);
        chunk.copy(frame, offset, pos, pos + bytes);
        offset += bytes;
        pos += bytes;
        if (offset === frameBytes) {
          yield new Uint8ClampedArray(frame.buffer, frame.byteOffset, frameBytes);
          offset = 0;
          remaining--;
        }
      }
    }
    if ((await done) !== 0 || remaining || offset) throw Error("Incomplete scene");
  } finally {
    if (decoder.exitCode === null) decoder.kill();
  }
}

export async function render(
  f: Film,
  d: Draft,
  file: string,
  track: FilmTrack | undefined,
  signal?: AbortSignal,
  customAudio?: string,
) {
  if (track && !isAudioUrl(track.url)) throw Error("Invalid soundtrack");
  if (!ready) {
    for (const [family, path] of Object.entries(fonts)) {
      if (!GlobalFonts.registerFromPath(join(root, "fonts", path + ".woff2"), family))
        throw Error("Font unavailable");
    }
    ready = true;
  }
  const line = timeline(f, d),
    len = duration(line);
  const paint = f.motion
    ? await loadMotion(f.motion, {
        Path2D,
        createCanvas: () => createCanvas(300, 150),
        image: (path) => loadImage(join(root, path)),
      })
    : undefined;
  const images: CanvasImageSource[] =
    f.clips || paint
      ? []
      : ((await Promise.all(
          f.shots.map((_, i) => loadImage(join(root, art(f, i)))),
        )) as unknown as CanvasImageSource[]);
  const canvas = createCanvas(720, 1280);
  const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
  const fps = paint ? 30 : 24;

  async function* frames() {
    if (paint) {
      for (let frame = 0; frame < Math.round(len * fps); frame++) {
        signal?.throwIfAborted();
        paint(ctx, d, frame / fps);
        yield Buffer.from(canvas.data());
      }
      return;
    }
    const [width, height] = f.portraitClips ? [576, 1024] : [320, 320];
    const frameBytes = width * height * 4;
    const tile = createCanvas(width, height);
    const surface = tile.getContext("2d");
    const originals = timeline(f, f.sample);
    for (const shot of line) {
      const length = Math.round(shot.seconds * fps);
      const clip = f.clips?.[shot.index];
      const file = join(root, "films", f.slug + "-" + (f.portraitClips ? "master" : clip) + ".mp4");
      const start = f.portraitClips ? originals[shot.index].start : 0;
      const pixels = clip === undefined ? null : decode(file, start, length, frameBytes, signal);
      try {
        for (let j = 0; j < length; j++) {
          signal?.throwIfAborted();
          if (pixels) {
            const frame = await pixels.next();
            if (frame.done) throw Error("Incomplete scene");
            surface.putImageData(new ImageData(frame.value, width, height), 0, 0);
            images[shot.index] = tile as unknown as CanvasImageSource;
          }
          draw(ctx, f, d, line, images, shot.start + j / fps);
          yield Buffer.from(canvas.data());
        }
        if (pixels && !(await pixels.next()).done) throw Error("Unexpected frame");
      } finally {
        await pixels?.return(undefined);
      }
    }
  }
  const audio = customAudio ?? (track && join(root, track.url));
  const music = !audio
    ? []
    : [
        ...(customAudio ? ["-f", "s16le", "-ar", "32000", "-ac", "1"] : ["-stream_loop", "-1"]),
        "-i",
        audio,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        // Preserve the artist, licence, source and edit notes from the ID3 tags.
        ...(!customAudio && track && hasMusicCredits(track)
          ? [
              "-map_metadata",
              "1",
              "-metadata",
              "title=",
              "-metadata",
              "description=Music trimmed and faded for the invitation.",
            ]
          : []),
        "-af",
        "apad,afade=t=out:st=" + (len - 1.15) + ":d=1.15",
        "-c:a",
        "aac",
        "-b:a",
        "144k",
      ];
  const encoder = spawn(
    /* turbopackIgnore: true */ ffmpeg,
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "720x1280",
      "-framerate",
      String(fps),
      "-i",
      "pipe:0",
      ...music,
      "-t",
      String(len),
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "veryfast",
      "-crf",
      f.portraitClips || paint ? "17" : "19",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      file,
    ],
    { signal, stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = new Promise<void>((resolve, reject) => {
    encoder.once("error", reject);
    encoder.once("close", (code) => (code === 0 ? resolve() : reject(Error("Encoding failed"))));
  });
  try {
    await Promise.all([
      done,
      pipeline(Readable.from(frames(), { highWaterMark: 1 }), encoder.stdin),
    ]);
  } finally {
    if (encoder.exitCode === null) encoder.kill();
  }
}

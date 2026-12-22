import { motionEvent, type Draft } from "../story";
import { collection, type MotionId } from "./collection";

// Only import the selected choreography. Keep mutable scratch canvases and gradients
// private to this one editor or export rather than sharing them between requests.
const artists = {
  sawan: () => import("./sawan"),
  heera: () => import("./heera"),
  udaan: () => import("./udaan"),
  mayur: () => import("./mayur"),
  marquee: () => import("./marquee"),
  raag: () => import("./raag"),
  arcade: () => import("./arcade"),
  fold: () => import("./fold"),
  baraat: () => import("./baraat"),
  reef: () => import("./reef"),
};
type Surface = {
  Path2D: typeof Path2D | typeof import("@napi-rs/canvas").Path2D;
  createCanvas: () => HTMLCanvasElement | import("@napi-rs/canvas").Canvas;
  image: (url: string) => Promise<HTMLImageElement | import("@napi-rs/canvas").Image>;
};
export type PaintFilm = (ctx: CanvasRenderingContext2D, draft: Draft, seconds: number) => void;

const calendar = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Two-line titles on the umbrella, music box and procession stages.
function splitLine(value: string) {
  const text = value.trim();
  let midpoint = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " " && Math.abs(i - text.length / 2) < Math.abs(midpoint - text.length / 2))
      midpoint = i;
  }
  return midpoint < 0 ? [text, ""] : [text.slice(0, midpoint), text.slice(midpoint + 1)];
}
function copy(d: Draft) {
  const info = d.events[motionEvent];
  const day = Date.parse(info.date + "T00:00:00Z");
  const [hour, minute] = info.time.split(":").map(Number);
  const [welcomeTop, welcomeBottom] = splitLine(d.welcome);
  const [closingTop, closingBottom] = splitLine(d.closing);
  return {
    first: d.first,
    second: d.second,
    occasion: d.occasion ?? "",
    city: d.city ?? "",
    venue: info.venue,
    date: Number.isFinite(day) ? calendar.format(day) : "",
    time: Number.isFinite(minute)
      ? (hour % 12 || 12) +
        (minute ? ":" + String(minute).padStart(2, "0") : "") +
        (hour < 12 ? " am" : " pm")
      : "",
    welcome: d.welcome,
    closing: d.closing,
    welcomeTop,
    welcomeBottom,
    closingTop,
    closingBottom,
  };
}

export async function loadMotion(id: MotionId, surface: Surface): Promise<PaintFilm> {
  const [artist, assets] = await Promise.all([
    artists[id](),
    Promise.all(
      collection[id].assets.map(
        async (name) => [name, await surface.image("/films/artwork/" + name)] as const,
      ),
    ),
  ]);
  const draw = artist.default(surface);
  const plates = Object.fromEntries(assets);
  let previous: Draft;
  let details: ReturnType<typeof copy>;
  return (ctx, draft, seconds) => {
    if (previous !== draft) {
      details = copy(draft);
      previous = draft;
    }
    ctx.save();
    ctx.scale(ctx.canvas.width / 720, ctx.canvas.height / 1280);
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, 720, 1280);
    draw(ctx, seconds, details, plates);
    ctx.restore();
  };
}

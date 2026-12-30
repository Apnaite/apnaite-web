import { createLake } from "./art/lake";

// Map actual sections, not a fixed wedding itinerary. A guest may have just
// one event, or several at the same stop, and the RSVP can grow as they fill it.
const views: Record<string, number> = {
  welcome: 1,
  story: 1.32,
  date: 1.64,
  gathering: 2,
  dance: 3,
  vows: 4,
  venue: 5,
  album: 5.23,
  reply: 5.52,
  wishes: 5.62,
  photos: 5.72,
  contact: 5.87,
  finale: 6,
};
const arrivalTime = 2.15;
const smooth = (x: number) => x * x * (3 - 2 * x);

export function voyage(
  canvas: HTMLCanvasElement,
  texture: HTMLElement,
  book: HTMLElement,
  onReady: (success: boolean) => void,
  onArrival: () => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0,
    clock = 0,
    ready = false,
    visible = true,
    disposed = false,
    arrived = false;
  let position = 0,
    dirty = true,
    stops: { y: number; scene: number }[] = [];
  const lake = createLake(canvas, texture, schedule);

  function schedule() {
    if (!frame && !disposed && ready && visible && !document.hidden)
      frame = requestAnimationFrame(render);
  }

  function resize() {
    lake.resize();
    measure();
  }

  function measure() {
    // Read only the static slots when the layout changes, never a moving card.
    const height = window.innerHeight;
    stops = [{ y: 0, scene: 0 }];
    for (const slot of book.querySelectorAll<HTMLElement>("#journey section[data-act]")) {
      const rect = slot.getBoundingClientRect();
      if (!rect.height) continue;
      const scene = views[slot.dataset.act!] ?? stops[stops.length - 1].scene;
      // Hold the same view throughout tall chapters.
      const start = window.scrollY + rect.top;
      const end = start + rect.height - height;
      stops.push({ y: start, scene });
      if (end > start) stops.push({ y: end, scene });
    }
    dirty = false;
    schedule();
  }

  function camera(y: number) {
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1],
        b = stops[i];
      if (y > b.y) continue;
      const p = Math.max(0, (y - a.y) / Math.max(1, b.y - a.y));
      const t = reduced.matches ? Math.round(p) : smooth(p);
      return a.scene + (b.scene - a.scene) * t;
    }
    return stops[stops.length - 1].scene;
  }

  function render(now: number) {
    frame = 0;
    if (disposed || document.hidden || !visible) return;
    if (dirty) measure();
    const dt = last ? Math.min(0.064, Math.max(0, (now - last) / 1000)) : 0;
    last = now;
    if (!reduced.matches) clock += dt;
    const to = camera(window.scrollY);
    const before = position;
    // A small amount of inertia on the boat only. The text follows the finger.
    position =
      reduced.matches || Math.abs(to - position) < 0.0001
        ? to
        : position + (to - position) * (1 - Math.exp(-dt * 20));
    const night = position >= 2.6;
    const wasNight = before >= 2.6;
    if (night !== wasNight) book.toggleAttribute("data-night", night);
    const wake = dt > 0 && !reduced.matches ? Math.tanh(((position - before) / dt) * 0.55) : 0;
    const intro = arrived || reduced.matches ? 1 : smooth(Math.min(1, clock / arrivalTime));
    lake.render(clock, position, intro, wake, reduced.matches);
    if (!arrived && intro >= 1) {
      arrived = true;
      onArrival();
    }
    if (!reduced.matches) schedule();
  }

  function visibility() {
    last = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    schedule();
  }
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  visibilityObserver.observe(canvas);
  const viewport = new ResizeObserver(resize);
  viewport.observe(canvas);
  const layout = new ResizeObserver(measure);
  layout.observe(book);
  // A host can replace an event without changing the height of the page.
  const edits = new MutationObserver((records) => {
    if (
      records.every(
        (change) =>
          change.type === "childList" &&
          ![...change.addedNodes, ...change.removedNodes].some((node) => node instanceof Element),
      )
    )
      return;
    dirty = true;
    schedule();
  });
  const timeline = book.querySelector("#journey");
  if (timeline)
    edits.observe(timeline, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ["data-act"],
    });
  window.addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", visibility);
  resize();
  lake.ready.then(
    () => {
      if (disposed) return;
      ready = true;
      onReady(true);
      schedule();
    },
    () => {
      if (!disposed) onReady(false);
    },
  );
  return {
    replay() {
      clock = position = last = 0;
      book.removeAttribute("data-night");
      arrived = false;
      schedule();
    },
    finish() {
      arrived = true;
      clock = Math.max(clock, arrivalTime);
      schedule();
    },
    lamp(x: number, y: number) {
      lake.floatLight(x, y, clock);
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      layout.disconnect();
      viewport.disconnect();
      visibilityObserver.disconnect();
      edits.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", visibility);
    },
  };
}

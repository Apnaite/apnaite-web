import type { Chapter } from "./content";
import { createLake } from "./art/lake";

// The scene clock is independent from form updates. Keep it alive even
// when the host edits the date or changes a function's title mid-transition.
export function voyage(
  canvas: HTMLCanvasElement,
  texture: HTMLElement,
  words: HTMLElement,
  onStop: (stop: number) => void,
  onReady: (success: boolean) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    ready = false,
    disposed = false,
    dirty = true,
    current = 0,
    shown = 0;
  const lake = createLake(canvas, texture, () => {
    dirty = true;
  });
  let clock = 0,
    last = performance.now(),
    start = 0,
    duration = 0,
    pos = 0,
    target = 0,
    from = 0;
  function resize() {
    lake.resize();
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function render(t: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min(80, Math.max(0, t - last));
    last = t;
    if (document.hidden || !ready || (reduced.matches && !dirty && !duration)) return;
    clock += dt / 1000;
    const smooth = (v: number) => {
      const x = Math.min(1, Math.max(0, v));
      return x * x * (3 - 2 * x);
    };
    const q = reduced.matches || !duration ? 1 : Math.max(0, Math.min(1, (t - start) / duration));
    const u = q < 0.5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2;
    pos = from + (target - from) * u;
    const direction = Math.sign(target - from);
    const alpha = q < 0.48 ? 1 - smooth(q / 0.25) : smooth((q - 0.49) / 0.46);
    words.style.opacity = String(alpha);
    words.style.transform =
      "translateX(" + (q < 0.48 ? -1 : 1) * direction * 28 * (1 - alpha) + "px)";
    if (shown !== current && q >= 0.48) {
      shown = current;
      onStop(current);
    }
    if (q >= 1) duration = 0;
    lake.render(
      clock,
      pos,
      reduced.matches ? 1 : smooth(clock / 2.15),
      Math.sin(q * Math.PI) * direction,
      reduced.matches,
    );
    dirty = false;
  }
  function jump(index: number, stop: Chapter, immediate = false) {
    current = index;
    start = performance.now();
    from = pos;
    target = stop.scene;
    duration =
      immediate || reduced.matches
        ? 0
        : from === target
          ? 600
          : 1600 + Math.abs(target - from) * 215;
    if (immediate) {
      shown = index;
      onStop(index);
    }
    dirty = true;
  }
  resize();
  reduced.addEventListener("change", resize);
  lake.ready.then(
    () => {
      if (disposed) return;
      ready = true;
      last = performance.now();
      render(last);
      onReady(true);
    },
    () => {
      if (!disposed) onReady(false);
    },
  );
  return {
    get busy() {
      return duration > 0;
    },
    get index() {
      return current;
    },
    jump,
    replay(stop: Chapter) {
      clock = 0;
      jump(0, stop, true);
    },
    lamp(x: number, y: number) {
      lake.floatLight(x, y, clock);
      dirty = true;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", resize);
    },
  };
}

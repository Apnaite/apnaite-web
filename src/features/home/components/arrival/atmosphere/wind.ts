/**
 * One shared animation clock for the hero's "living photo" effects (swaying flowers, drifting
 * petals). Everything reads the same wind, so a gust moves the flowers and the
 * petals together. The clock only runs while at least one effect is on screen and the tab is
 * visible.
 */

type Tick = (time: number, delta: number) => void;
type Subscriber = { tick: Tick; active: boolean };

const subscribers = new Set<Subscriber>();
let frame = 0;
let lastTime = 0;
let listening = false;

function loop(now: number) {
  frame = 0;
  const time = now / 1000;
  const delta = lastTime ? Math.min(0.05, time - lastTime) : 1 / 60;
  lastTime = time;

  let anyActive = false;
  for (const subscriber of subscribers) {
    if (!subscriber.active) continue;
    anyActive = true;
    subscriber.tick(time, delta);
  }
  if (anyActive) frame = requestAnimationFrame(loop);
  else lastTime = 0;
}

function wake() {
  if (frame || document.hidden) return;
  if ([...subscribers].some((subscriber) => subscriber.active)) {
    frame = requestAnimationFrame(loop);
  }
}

function onVisibilityChange() {
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  } else {
    wake();
  }
}

/**
 * Calls `tick` on every animation frame while `element` is on screen. Does nothing for visitors
 * who prefer reduced motion. Returns a cleanup function.
 */
export function onWindFrame(element: Element, tick: Tick) {
  if (!motionAllowed()) return () => {};
  if (!listening) {
    document.addEventListener("visibilitychange", onVisibilityChange);
    listening = true;
  }

  const subscriber: Subscriber = { tick, active: false };
  subscribers.add(subscriber);

  const observer = new IntersectionObserver(([entry]) => {
    subscriber.active = Boolean(entry?.isIntersecting);
    wake();
  });
  observer.observe(element);

  return () => {
    observer.disconnect();
    subscribers.delete(subscriber);
  };
}

/**
 * Wind strength from 0 (calm) to 1 (gust) at a moment in time. A few slow waves layered
 * together, so gusts build and fade instead of repeating in an obvious rhythm.
 */
export function windAt(time: number) {
  const value =
    0.46 +
    0.26 * Math.sin(time * 0.37) +
    0.15 * Math.sin(time * 0.83 + 1.3) +
    0.07 * Math.sin(time * 2.1 + 0.4) +
    0.04 * Math.sin(time * 5.3 + 2.2);
  return Math.min(1, Math.max(0, value));
}

/** True when the visitor hasn't asked for reduced motion. */
export function motionAllowed() {
  return window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

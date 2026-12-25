/** Matches the slide transition, plus a moment to settle. */
const lockTime = 450;
/** Silence that ends a gesture. Trackpad momentum and a flicked mouse wheel never pause this long. */
const pauseTime = 150;
/** Pixels to scroll before the slide moves. */
const threshold = 32;

/**
 * Turns wheel events into slide steps: one step per swipe or wheel flick, however long it lasts.
 * Returns -1, 0 or 1 for each event.
 *
 * A trackpad keeps sending momentum after the fingers lift, so a second swipe can begin without
 * a pause. It shows as a clear, lasting rise in speed. Speed is measured per millisecond because
 * a busy page merges several events into a big one, which is not a new push.
 */
export function createWheelSteps() {
  let lastEvent = -Infinity;
  let lastStep = -Infinity;
  let direction = 0;
  let distance = 0;
  let stepped = false;
  let speed = 0;
  let peak = 0;
  let low = 0;
  let risingSince: number | null = null;

  function begin() {
    distance = 0;
    stepped = false;
    speed = peak = low = 0;
    risingSince = null;
  }

  return function step(delta: number, time: number) {
    const gap = time - lastEvent;
    const paused = gap >= pauseTime;
    const sign = Math.sign(delta);
    const reversed = direction !== 0 && sign !== direction;
    if (!sign || (!paused && reversed && Math.abs(delta) < 5)) return 0; // trackpad jitter

    if (paused || reversed) begin();
    lastEvent = time;
    direction = sign;

    const elapsed = Math.min(Math.max(gap, 8), pauseTime);
    const weight = 1 - Math.exp(-elapsed / 40);
    speed += (Math.abs(delta) / elapsed - speed) * weight;

    if (stepped) {
      const sinceStep = time - lastStep;
      if (speed > peak && (sinceStep < 250 || low > peak * 0.5)) {
        peak = low = speed; // still speeding up in the same swipe
      }
      low = Math.min(low, speed);
      const rising = low < peak * 0.6 && speed > low * 1.8 && speed > low + 0.25;
      risingSince = rising ? (risingSince ?? time) : null;
      if (risingSince === null || time - risingSince < 40 || sinceStep < lockTime) return 0;
      begin();
    }

    distance += delta;
    if (Math.abs(distance) < threshold || time - lastStep < lockTime) return 0;
    stepped = true;
    lastStep = time;
    peak = low = speed;
    return direction;
  };
}

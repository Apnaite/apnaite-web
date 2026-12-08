/**
 * Where the flowers are in each hero photo, so they can sway in the wind.
 *
 * Sprites are flower/leaf cut-outs of the photo (public/images/landing/fx). They sit exactly on
 * top of the photo and sway around `pivot`. Lights are lamps that get a soft flickering glow. Positions are percentages of the photo (left, top),
 * so they line up at any screen size.
 */

export type FxSprite = {
  src: string;
  /** Left, top, width, height in percent of the photo. */
  box: readonly [number, number, number, number];
  /** Point it swings around, in percent of the sprite. Top for hanging things, bottom for pots. */
  pivot: readonly [number, number];
  /** Largest swing in degrees. Keep it small (0.5–3) or the cut-out edges show. */
  sway: number;
  /** Hangs from its pivot (garlands, vines) rather than standing on it (pots, trees). */
  hangs?: boolean;
};

/** A lamp that gets a soft, flickering glow. */
export type FxLight = {
  /** Centre, in percent of the photo. */
  x: number;
  y: number;
  /** Glow diameter, in percent of the photo width. */
  size: number;
  /** 0–1 */
  strength: number;
};

export type PhotoFx = {
  sprites: readonly FxSprite[];
  lights?: readonly FxLight[];
};

/* ------------------------------------------------------------------ Helpers */

const PHOTO_WIDTH = 1536;
const PHOTO_HEIGHT = 1024;

/** Sprite from a cut-out made at (x, y, w, h) in the 1536 × 1024 source photo. */
function sprite(
  name: string,
  [x, y, w, h]: [number, number, number, number],
  options: Omit<FxSprite, "src" | "box">,
): FxSprite {
  const pct = (value: number, size: number) => Number(((value / size) * 100).toFixed(3));
  return {
    src: `/images/landing/fx/${name}.webp`,
    box: [pct(x, PHOTO_WIDTH), pct(y, PHOTO_HEIGHT), pct(w, PHOTO_WIDTH), pct(h, PHOTO_HEIGHT)],
    ...options,
  };
}

/* -------------------------------------------------------------- Gate photo */

/** Used while the gate is still closed; the effects fade out as it opens. */
export const gateFx: PhotoFx = {
  sprites: [
    // Jasmine strings hanging in the archway
    sprite("gate-strand-1", [498, 138, 56, 114], {
      pivot: [50, 0],
      sway: 3.2,
      hangs: true,
    }),
    sprite("gate-strand-2", [658, 118, 56, 104], {
      pivot: [50, 0],
      sway: 3.6,
      hangs: true,
    }),
    sprite("gate-strand-3", [740, 50, 58, 132], {
      pivot: [50, 0],
      sway: 2.6,
      hangs: true,
    }),
    sprite("gate-strand-4", [826, 118, 56, 102], {
      pivot: [50, 0],
      sway: 3.6,
      hangs: true,
    }),
    sprite("gate-strand-5", [978, 138, 56, 108], {
      pivot: [50, 0],
      sway: 3.2,
      hangs: true,
    }),
    // Climbing jasmine on the walls
    sprite("gate-vine-left", [0, 0, 380, 290], { pivot: [35, 0], sway: 1.3, hangs: true }),
    sprite("gate-vine-left-low", [0, 270, 115, 330], { pivot: [20, 0], sway: 1.4, hangs: true }),
    sprite("gate-vine-right", [1200, 0, 336, 340], { pivot: [70, 0], sway: 1.3, hangs: true }),
    sprite("gate-ivy-right", [1420, 520, 116, 400], { pivot: [90, 0], sway: 1.1, hangs: true }),
    // Jasmine bouquets in the brass urns
    sprite("gate-vase-left", [60, 555, 330, 225], { pivot: [50, 100], sway: 1.8 }),
    sprite("gate-vase-right", [1170, 555, 350, 260], { pivot: [55, 100], sway: 1.7 }),
  ],
  lights: [
    // The two lanterns on the walls either side of the gate
    { x: 10.58, y: 41.1, size: 15, strength: 0.75 },
    { x: 88.1, y: 41.3, size: 14, strength: 0.75 },
  ],
};

/* --------------------------------------------------------- Courtyard photo */

/** Ready but not switched on. To use it, add `fx: courtyardFx` to the interior photo in content.ts. */
export const courtyardFx: PhotoFx = {
  sprites: [
    sprite("courtyard-cascade-left", [140, 0, 330, 340], {
      pivot: [50, 0],
      sway: 1.1,
      hangs: true,
    }),
    sprite("courtyard-cascade-right", [1090, 0, 446, 210], {
      pivot: [60, 0],
      sway: 0.8,
      hangs: true,
    }),
    sprite("courtyard-strands-right", [1200, 170, 190, 240], {
      pivot: [50, 0],
      sway: 1.5,
      hangs: true,
    }),
    sprite("courtyard-tree-left", [240, 205, 330, 225], { pivot: [45, 100], sway: 0.8 }),
    sprite("courtyard-pot-left", [120, 680, 260, 220], { pivot: [50, 100], sway: 1.7 }),
    sprite("courtyard-pot-right", [1200, 640, 336, 270], { pivot: [50, 100], sway: 1.5 }),
    sprite("courtyard-bush-left", [0, 600, 170, 400], { pivot: [0, 100], sway: 1.3 }),
  ],
};

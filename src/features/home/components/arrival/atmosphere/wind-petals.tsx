"use client";

import { useEffect, useRef } from "react";

import { onWindFrame, windAt } from "./wind";

/** Marigold, jasmine and rose petals. */
const PETAL_COLOURS = [
  ["#f39a2b", "#c96a12"],
  ["#f7b13f", "#d68418"],
  ["#ee8420", "#b85a10"],
  ["#fff6e4", "#d9c9a6"],
  ["#fbf0d8", "#cdb98f"],
  ["#d9586c", "#9e3245"],
] as const;

type Petal = {
  x: number;
  y: number;
  /** Depth: 0.5 (far, small, slow) to 1.4 (near, big, fast). */
  depth: number;
  size: number;
  colour: (typeof PETAL_COLOURS)[number];
  long: boolean;
  speedX: number;
  fall: number;
  spin: number;
  spinSpeed: number;
  tumble: number;
  tumbleSpeed: number;
  phase: number;
};

const random = (min: number, max: number) => min + Math.random() * (max - min);

function newPetal(width: number, height: number, anywhere: boolean): Petal {
  const depth = random(0.5, 1.4);
  // New petals blow in from the left (upwind) edge or drop in from the top.
  const fromSide = !anywhere && Math.random() < 0.55;
  return {
    x: anywhere ? random(0, width) : fromSide ? -20 : random(-0.25 * width, width),
    y: anywhere ? random(0, height) : fromSide ? random(0, height * 0.75) : -20,
    depth,
    size: random(3, 6.5) * depth * (width < 700 ? 0.75 : 1),
    colour: PETAL_COLOURS[Math.floor(Math.random() * PETAL_COLOURS.length)]!,
    long: Math.random() < 0.4,
    speedX: 0,
    fall: random(18, 42),
    spin: random(0, Math.PI * 2),
    spinSpeed: random(-2.2, 2.2),
    tumble: random(0, Math.PI * 2),
    tumbleSpeed: random(2, 5),
    phase: random(0, Math.PI * 2),
  };
}

/**
 * Petals carried across the hero by the wind. As you scroll, nearby petals spread out past the
 * camera.
 */
export function WindPetals({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let petals: Petal[] = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const petalCount = width < 700 ? 16 : 30;
      petals = Array.from({ length: petalCount }, () => newPetal(width, height, true));
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let lastScroll = window.scrollY;

    const stop = onWindFrame(canvas, (time, delta) => {
      // Scrolling walks the camera forward, so nearby petals spread out past it.
      const scroll = window.scrollY;
      const zoom = Math.max(-0.08, Math.min(0.08, (scroll - lastScroll) * 0.0009));
      lastScroll = scroll;
      const centreX = width / 2;
      const centreY = height * 0.55;

      context.clearRect(0, 0, width, height);

      for (let index = 0; index < petals.length; index++) {
        const petal = petals[index]!;
        const gust = windAt(time - (petal.x / Math.max(width, 1)) * 1.4);
        const target = (18 + gust * 150) * petal.depth;
        petal.speedX += (target - petal.speedX) * Math.min(1, delta * 1.6);
        petal.x += (petal.speedX + Math.sin(time * 1.7 + petal.phase) * 16 * petal.depth) * delta;
        petal.y +=
          (petal.fall * petal.depth * (1.15 - gust * 0.45) +
            Math.cos(time * 1.3 + petal.phase) * 12) *
          delta;
        petal.x += (petal.x - centreX) * zoom * petal.depth;
        petal.y += (petal.y - centreY) * zoom * petal.depth;
        petal.spin += petal.spinSpeed * delta * (0.6 + gust);
        petal.tumble += petal.tumbleSpeed * delta * (0.6 + gust);

        if (petal.x > width + 30 || petal.y > height + 30 || petal.y < -60 || petal.x < -80) {
          petals[index] = newPetal(width, height, false);
          continue;
        }

        // Turning over in the air: squash it and shade the side facing away from the light.
        const facing = Math.cos(petal.tumble);
        const light = 0.62 + 0.38 * Math.abs(facing);
        context.save();
        context.translate(petal.x, petal.y);
        context.rotate(petal.spin);
        context.scale(1, Math.max(0.12, Math.abs(facing)));
        context.globalAlpha = Math.min(1, 0.55 + petal.depth * 0.35);
        context.fillStyle = facing > 0 ? petal.colour[0] : petal.colour[1];
        context.beginPath();
        const length = petal.size * (petal.long ? 1.5 : 1);
        context.ellipse(0, 0, length, petal.size * 0.62, 0, 0, Math.PI * 2);
        context.fill();
        // Soft sheen along the petal
        context.globalAlpha *= 0.35 * light;
        context.fillStyle = "#fff8e8";
        context.beginPath();
        context.ellipse(
          -length * 0.2,
          -petal.size * 0.15,
          length * 0.5,
          petal.size * 0.22,
          0,
          0,
          Math.PI * 2,
        );
        context.fill();
        context.restore();
      }
    });

    return () => {
      stop();
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}

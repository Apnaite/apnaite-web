"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

import styles from "../arrival.module.css";
import type { FxLight, FxSprite, PhotoFx } from "./photo-fx";
import { onWindFrame, windAt } from "./wind";

type PhotoFxLayerProps = {
  fx: PhotoFx;
  /** Same class as the photo underneath, so the layer moves and fades with it. */
  className?: string;
};

/**
 * Brings a hero photo to life: flower cut-outs sway in the wind and lamps glow. Sits exactly on
 * top of its photo; it's invisible until the hero turns effects on.
 */
export function PhotoFxLayer({ fx, className }: PhotoFxLayerProps) {
  return (
    <>
      {fx.sprites.length > 0 ? (
        <div className={cn(styles.fxLayer, className)}>
          <SwayingSprites sprites={fx.sprites} />
        </div>
      ) : null}
      {fx.lights?.length ? (
        <div className={cn(styles.fxLayer, styles.glowLayer, className)}>
          <Glows lights={fx.lights} />
        </div>
      ) : null}
    </>
  );
}

/* ----------------------------------------------------------------- Flowers */

function SwayingSprites({ sprites }: { sprites: readonly FxSprite[] }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const elements = [...frame.querySelectorAll<HTMLElement>("[data-sway]")];

    return onWindFrame(frame, (time) => {
      elements.forEach((element, index) => {
        const sprite = sprites[index];
        if (!sprite) return;
        const [left] = sprite.box;
        // Gusts travel across the photo from left to right.
        const gust = windAt(time - (left / 100) * 1.4);
        const flutter = Math.sin(time * (1.9 + (index % 5) * 0.23) + index * 1.7);
        // Hanging things swing their bottom downwind; potted things lean their top downwind.
        const direction = sprite.hangs ? -1 : 1;
        const angle = direction * sprite.sway * ((gust - 0.3) * 1.25 + flutter * 0.22);
        element.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      });
    });
  }, [sprites]);

  return (
    <div ref={frameRef} className={styles.fxFrame}>
      {sprites.map((sprite) => {
        const [left, top, width, height] = sprite.box;
        const box = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` };
        return (
          <Image
            key={sprite.src}
            src={sprite.src}
            alt=""
            width={1}
            height={1}
            unoptimized
            // Lazy, so phones, which hide the flowers, never download them.
            loading="lazy"
            data-sway=""
            className={styles.sprite}
            style={
              {
                ...box,
                transformOrigin: `${sprite.pivot[0]}% ${sprite.pivot[1]}%`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Lamps */

function Glows({ lights }: { lights: readonly FxLight[] }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const elements = [...frame.querySelectorAll<HTMLElement>("[data-glow]")];

    return onWindFrame(frame, (time) => {
      elements.forEach((element, index) => {
        const light = lights[index];
        if (!light) return;
        const seed = index * 2.39;
        // A candle flame: a few quick waves on top of each other.
        const flicker =
          0.82 +
          0.09 * Math.sin(time * 8.7 + seed) +
          0.06 * Math.sin(time * 17.3 + seed * 1.7) +
          0.04 * Math.sin(time * 31.1 + seed * 0.6);
        element.style.opacity = (light.strength * flicker).toFixed(3);
        element.style.transform = `translate(-50%, -50%) scale(${(0.96 + flicker * 0.05).toFixed(3)})`;
      });
    });
  }, [lights]);

  return (
    <div ref={frameRef} className={styles.fxFrame}>
      {lights.map((light) => (
        <span
          key={`${light.x}-${light.y}`}
          data-glow=""
          className={styles.glow}
          style={{
            left: `${light.x}%`,
            top: `${light.y}%`,
            width: `${light.size}%`,
            opacity: light.strength,
          }}
        />
      ))}
    </div>
  );
}

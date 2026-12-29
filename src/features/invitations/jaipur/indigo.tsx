"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./indigo.module.css";

import type { Cover, OpeningProps } from "./cover";
const weaveUrl = "/images/invitation-templates/jaipur/indigo-weave.webp";
const duration = 6960;

function smooth(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// Project the woven fabric onto a rolling cylinder, tracking the same length
// of cloth as the roll travels. Each row is foreshortened near the tangent.
function unfurl(canvas: HTMLCanvasElement, cloth: HTMLImageElement, edge: HTMLElement) {
  const c = canvas.getContext("2d", { alpha: false });
  const w = 840,
    h = 212;
  canvas.width = w;
  canvas.height = h;
  if (!c) return () => {};
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "#060510f2");
  shade.addColorStop(0.12, "#08051475");
  shade.addColorStop(0.41, "#150d1608");
  shade.addColorStop(0.65, "#ffd19028");
  shade.addColorStop(0.82, "#2307111a");
  shade.addColorStop(0.96, "#0d081892");
  shade.addColorStop(1, "#060616ec");
  const angle = (row: number) => Math.asin((row * 2) / h - 1);
  return (t: number) => {
    const height = edge.clientHeight;
    const aspect = height / Math.max(1, edge.clientWidth);
    const p = smooth(t),
      y = -0.14 + 1.28 * p;
    const skew = 0.033 * Math.sin(p * Math.PI * 2) - 0.014;
    edge.style.clipPath =
      "polygon(0 0,100% 0,100% " + 100 * (y + skew) + "%,0 " + 100 * (y - skew) + "%)";
    canvas.style.transform =
      "translate3d(0,calc(" +
      y * height +
      "px - 50%),0) rotate(" +
      Math.atan(2 * skew * aspect) +
      "rad)";
    const scale = cloth.naturalWidth / w;
    const length = cloth.naturalHeight;
    const shift = (y * aspect * cloth.naturalWidth) / 1.18;
    c.fillStyle = "#112645";
    c.fillRect(0, 0, w, h);
    if (length > 0 && cloth.complete) {
      for (let row = 0; row < h; row += 2) {
        const a = angle(row),
          b = angle(row + 2);
        const v = (((a * h * 0.5 * scale - shift) % length) + length) % length;
        const thickness = (b - a) * h * 0.5 * scale;
        c.drawImage(cloth, 0, v, cloth.naturalWidth, thickness, 0, row, w, 2);
        if (v + thickness > length) {
          const rest = ((v + thickness - length) / thickness) * 2;
          c.drawImage(
            cloth,
            0,
            0,
            cloth.naturalWidth,
            v + thickness - length,
            0,
            row + 2 - rest,
            w,
            rest,
          );
        }
      }
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
  };
}

function Signature({ cover }: { cover: Cover }) {
  return (
    <>
      <div className={s.eyebrow}>The wedding of</div>
      <div className={s.calligraphy} data-couple="">
        {cover.first}{" "}
        <span>
          <i>&amp;</i> {cover.second}
        </span>
      </div>
      <div className={s.date}>
        {cover.date} <b>✦</b> {cover.place}
      </div>
    </>
  );
}

export default function Indigo({ phase, onDone, cover }: OpeningProps) {
  const canvas = useRef<HTMLCanvasElement>(null),
    scene = useRef<HTMLDivElement>(null),
    weave = useRef<HTMLImageElement | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const cloth = new Image();
    cloth.src = weaveUrl;
    weave.current = cloth;
    return () => {
      weave.current = null;
    };
  }, []);
  useEffect(() => {
    if (phase !== "opening" || !canvas.current || !scene.current || !weave.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done.current();
      return;
    }
    const sheet = canvas.current,
      edge = scene.current;
    const paint = unfurl(sheet, weave.current, edge);
    const start = performance.now();
    let frame = 0;
    function tick(now: number) {
      const elapsed = now - start;
      if (elapsed >= duration) {
        done.current();
        return;
      }
      if (elapsed >= 2750 && elapsed < 5940) {
        paint((elapsed - 2750) / 3190);
      } else if (elapsed >= 5940) {
        sheet.style.visibility = "hidden";
        edge.style.clipPath = "none";
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sheet.style.removeProperty("visibility");
      sheet.style.removeProperty("transform");
      edge.style.removeProperty("clip-path");
    };
  }, [phase]);
  return (
    <div className={s.spread} data-state={phase}>
      {phase !== "open" && (
        <div className={s.paper}>
          <header className={s.heading}>
            <Signature cover={cover} />
          </header>
          <div className={s.dye} />
          <div className={s.light} />
          <div className={s.shadow} />
          <div className={s.carving}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ transform: "translateZ(" + (i - 5) * 0.54 + "cqw)" }} />
            ))}
          </div>
          <div className={s.hint}>
            Tap the block or scroll
            <svg
              viewBox="0 0 70 10"
              stroke="currentColor"
              fill="none"
              strokeWidth=".8"
              aria-hidden="true"
            >
              <path d="M0 4h26m18 0h26M30 2l5 5 5-5" />
            </svg>
          </div>
        </div>
      )}
      <div ref={scene} className={s.scene} aria-hidden={phase === "closed"}>
        <header className={s.reveal}>
          <Signature cover={cover} />
        </header>
        {phase !== "closed" && (
          <div className={s.petals} aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    left: 3 + ((i * 19) % 91) + "%",
                    animationDelay: (phase === "opening" ? 3.75 : 0) + i * 0.24 + "s",
                    animationDuration: 5.5 + (i % 5) * 0.54 + "s",
                    "--fall": (i % 2 ? -1 : 1) * (9 + (i % 7) * 3) + "cqw",
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>
      {phase === "opening" && <canvas className={s.roll} ref={canvas} aria-hidden="true" />}
    </div>
  );
}

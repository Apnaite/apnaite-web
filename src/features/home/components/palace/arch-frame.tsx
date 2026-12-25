import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./palace.module.css";

/** Each shape's size, and how far down its arch reaches. */
const shapes = {
  tall: { width: 178, height: 316, spring: 68 },
  short: { width: 160, height: 220, spring: 58 },
} as const;

/** Half of a scalloped palace arch, as parts of the width and of the arch's height. */
const scallops = [
  [0, 1],
  [0.045, 0.66],
  [0.17, 0.4],
  [0.34, 0.22],
] as const;

function archPath({ width, height, spring }: { width: number; height: number; spring: number }) {
  const left = scallops.map(([x, y]) => [x * width, y * spring]);
  const right = left.map(([x, y]) => [width - x, y]).reverse();
  const curve = (points: number[][]) =>
    points
      .slice(1)
      .map(([x, y], index) => {
        const radius = (Math.hypot(x - points[index][0], y - points[index][1]) * 0.6).toFixed(2);
        return `A${radius} ${radius} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join("");
  const x = (part: number) => (part * width).toFixed(2);
  const y = (part: number) => (part * spring).toFixed(2);
  // The scallops on each side meet in a small point at the top.
  const point =
    `C${x(0.36)} ${y(0.05)} ${x(0.465)} ${y(0.12)} ${x(0.5)} 0` +
    `C${x(0.535)} ${y(0.12)} ${x(0.64)} ${y(0.05)} ${x(0.66)} ${y(0.22)}`;
  return `M0 ${height}V${spring}${curve(left)}${point}${curve(right)}V${height}Z`;
}

const paths = { tall: archPath(shapes.tall), short: archPath(shapes.short) };

/** A picture in a palace window: an arch with a gold line on each side of its border. */
export function ArchFrame({
  shape,
  className,
  children,
}: {
  shape: keyof typeof shapes;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const { width, height } = shapes[shape];
  const path = paths[shape];

  return (
    <span
      className={cn(styles.arch, className)}
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-hidden
    >
      <svg viewBox={`0 0 ${width} ${height}`} fill="none">
        <defs>
          <linearGradient id={id + "gold"} x1="0" y1="0" x2="1" y2="1">
            <stop className={styles.goldEdge} />
            <stop offset="0.5" className={styles.goldShine} />
            <stop offset="1" className={styles.goldEdge} />
          </linearGradient>
          <clipPath id={id + "arch"} clipPathUnits="objectBoundingBox">
            <path d={path} transform={`scale(${1 / width} ${1 / height})`} />
          </clipPath>
        </defs>
        <path d={path} stroke={`url(#${id}gold)`} strokeWidth="15" />
        <path d={path} className={styles.border} strokeWidth="11.5" />
        <path d={path} stroke={`url(#${id}gold)`} strokeWidth="2.4" />
      </svg>
      <span className={styles.picture} style={{ clipPath: `url(#${id}arch)` }}>
        {children}
      </span>
    </span>
  );
}

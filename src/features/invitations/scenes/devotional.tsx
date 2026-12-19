import type { CSSProperties } from "react";
import s from "./devotional.module.css";

export function LakshmiAshirwad() {
  return (
    <div className={s.altar} aria-hidden>
      <div className={s.lakshmi}>
        <div className={s.halo} />
        <div className={s.offering}>
          {Array.from({ length: 17 }, (_, index) => (
            <i
              key={index}
              style={
                {
                  "--drift": 9 + ((index * 7) % 15) + "%",
                  animationDelay: 0.08 * index + "s",
                  animationDuration: 1.16 + (index % 5) * 0.09 + "s",
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function KedarYatra() {
  return (
    <div className={s.pilgrimage} aria-hidden>
      <div className={s.sanctum}>
        <div className={s.water} />
        <i />
        <i />
      </div>
      <div className={s.temple}>
        <div className={s.threshold} />
      </div>
      <div className={s.radiance} />
    </div>
  );
}

export function VrindavanJhula() {
  return (
    <div className={s.garden} aria-hidden>
      <div className={s.river} />
      <div className={s.canopy}>
        <div className={s.swing} />
      </div>
    </div>
  );
}

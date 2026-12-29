"use client";

import { useEffect } from "react";
import s from "./camera.module.css";

import type { OpeningProps } from "./cover";

function Insignia() {
  return (
    <svg
      aria-hidden="true"
      className={s.mark}
      viewBox="0 0 174 34"
      fill="none"
      stroke="currentColor"
    >
      <path d="M2 20h48q17 0 16-7c-1-5-7-2-4 1q7 10 20 6m10 0q13 4 20-6c3-3-3-6-4-1q-1 7 16 7h48" />
      <path d="M87 2Q74 13 87 23Q100 13 87 2Zm0 21Q72 7 70 9Q71 22 87 23Zm0 0q16-1 17-14Q102 7 87 23Zm-8-1q-7-7-13-1 7 6 13 1Zm16 0q7-7 13-1-7 6-13 1Z" />
      <path
        d="m87 25 2.5 4-2.5 4-2.5-4zM52 20l3-2 3 2-3 2zm64 0 3-2 3 2-3 2z"
        fill="currentColor"
      />
    </svg>
  );
}

function Body() {
  return (
    <div className={s.body}>
      <span className={s.ruby} />
      <div className={s.lens}>
        {Array.from({ length: 8 }, (_, n) => (
          <i key={n} style={{ transform: "rotate(" + n * 45 + "deg)" }} />
        ))}
      </div>
      <i className={s.glow} />
      <i className={s.strobe} />
      <i className={s.star} />
    </div>
  );
}

function Prints({ initials }: { initials: string }) {
  return (
    <div className={s.gate}>
      <div className={s.strip}>
        <div className={s.portrait}>
          <div className={s.photo} />
          <div className={s.stamp}>{initials}</div>
        </div>
        <div className={s.walk}>
          <div className={s.photo} />
        </div>
        <div className={s.rings}>
          <div className={s.photo} />
        </div>
      </div>
    </div>
  );
}

export default function Camera({ phase, onDone, cover }: OpeningProps) {
  useEffect(() => {
    if (phase !== "opening") return;
    const id = window.setTimeout(
      onDone,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 7700,
    );
    return () => window.clearTimeout(id);
  }, [phase, onDone]);

  return (
    <div className={s.camera} data-stage={phase}>
      <div className={s.light} aria-hidden="true" />
      <div className={s.intro} aria-hidden={phase !== "closed"}>
        <Insignia />
        <p className={s.kicker}>The wedding of</p>
        <h1 className={s.names}>
          {cover.first} <i>&amp;</i> {cover.second}
        </h1>
        <p className={s.date}>
          {cover.date} <span>◆</span> {cover.place}
        </p>
      </div>
      <div className={s.rig} aria-hidden="true">
        <Body />
        <Prints initials={cover.initials} />
      </div>
      <div className={s.hint} aria-hidden="true">
        <p>Tap the ruby</p>
        <span>or scroll to open</span>
      </div>
      <div className={s.finish} aria-hidden={phase === "closed"}>
        <Insignia />
        <p className={s.kicker}>Please join us as we marry</p>
        <h1 data-couple="" className={s.names}>
          {cover.first} <i>&amp;</i> {cover.second}
        </h1>
        <p className={s.date}>{cover.weekday}</p>
        <p className={s.city}>{cover.place}</p>
      </div>
      <div className={s.flash} aria-hidden="true" />
    </div>
  );
}

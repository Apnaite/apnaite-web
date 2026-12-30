"use client";

import { useEffect } from "react";
import { ArrowDown } from "lucide-react";
import s from "./watch.module.css";

import type { OpeningProps } from "./cover";

function Hand({ short = false }: { short?: boolean }) {
  return (
    <div className={short ? s.hour : s.minute}>
      <svg viewBox="0 0 22 130" preserveAspectRatio="none">
        <defs>
          <linearGradient id={short ? "hours" : "minutes"}>
            <stop stopColor="#976027" />
            <stop offset=".32" stopColor="#fff7b3" />
            <stop offset=".68" stopColor="#e79b46" />
            <stop offset="1" stopColor="#a06728" />
          </linearGradient>
        </defs>
        <path
          d="M11 0C11 16 32 26 13 40L14 108L17 122L11 129L5 122L8 108L9 40C-10 26 11 16 11 0ZM11 18L6 27L11 35L16 27Z"
          fill={short ? "url(#hours)" : "url(#minutes)"}
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}
export default function Watch({ phase, onDone, cover }: OpeningProps) {
  useEffect(() => {
    if (phase !== "opening") return;
    const id = setTimeout(onDone, 7450);
    return () => clearTimeout(id);
  }, [phase, onDone]);
  return (
    <div className={s.sky} data-state={phase}>
      <div className={s.stars} aria-hidden="true">
        {Array.from({ length: 37 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 31 + 18) % 97) + "%",
              top: ((i * 53 + 1) % 96) + "%",
              animationDelay: -0.4 * i + "s",
              animationDuration: 2.1 + (i % 4) + "s",
            }}
          />
        ))}
      </div>
      <div className={s.wish} aria-hidden={phase !== "closed"}>
        <p>Save the date</p>
        <h1>
          {cover.first} <i>&amp;</i> {cover.second}
        </h1>
        <p>{cover.numeric}</p>
      </div>
      <div className={s.gem} aria-hidden="true">
        <div className={s.case}>
          <div className={s.inside} />
          <div className={s.shadow} />
          <div className={s.lid}>
            <div className={s.front}>
              <Hand short />
              <Hand />
              <div className={s.pin} />
              <div className={s.reflection} />
            </div>
            <div className={s.back}>
              <span>{cover.initials}</span>
            </div>
          </div>
          <div className={s.halo} />
        </div>
      </div>
      <div className={s.hint}>
        Tap the watch or scroll
        <ArrowDown size={17} />
      </div>
      <div className={s.portrait} />
      <div className={s.final} aria-hidden={phase === "closed"}>
        <p>Together, for all time</p>
        <h1 data-couple="">
          {cover.first} <i>&amp;</i> {cover.second}
        </h1>
        <span>
          {cover.date}　✦　{cover.place}
        </span>
      </div>
    </div>
  );
}

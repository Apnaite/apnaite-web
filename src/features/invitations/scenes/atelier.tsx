import { Flower2, Snowflake, Sprout, SunMedium } from "lucide-react";
import type { CSSProperties } from "react";
import type { Scene } from "./content";
import s from "./atelier.module.css";

type Motion = NonNullable<Scene["art"]>["motion"];

function Diya() {
  return (
    <svg className={s.diya} viewBox="0 0 100 98">
      <defs>
        <linearGradient id="brass">
          <stop stopColor="#a34714" />
          <stop offset=".26" stopColor="#ffdc76" />
          <stop offset=".49" stopColor="#bf681d" />
          <stop offset=".78" stopColor="#ffe598" />
          <stop offset="1" stopColor="#b45813" />
        </linearGradient>
      </defs>
      <path fill="url(#brass)" d="M42 66Q52 80 32 84L21 87V90H79V87L68 84Q48 80 58 66" />
      <path fill="url(#brass)" d="M2 43Q50 55 98 43Q51 101 2 43" />
      <ellipse cx="50" cy="43" rx="47" ry="5" fill="#8f3310" stroke="#ffcb5c" />
      <g className={s.flame}>
        <path fill="#ffba3d" d="M50 43C27 34 53 16 52 0C64 22 69 37 50 43" />
        <path fill="#ffffde" d="M50 43Q40 36 52 18Q62 41 50 43" />
      </g>
      <path d="M22 57Q50 72 78 57M38 84H62M22 88H78" fill="none" stroke="#762f0a" />
    </svg>
  );
}
function Bell() {
  return (
    <svg className={s.bell} viewBox="0 0 80 340" preserveAspectRatio="xMidYMin meet">
      <path stroke="currentColor" strokeWidth="3" d="M40 0V275" />
      <path
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="1 8"
        d="M40 0V275"
      />
      <g transform="translate(0 175)" fill="url(#bell-metal)" stroke="#9e5119">
        <circle cx="40" cy="95" r="7" />
        <circle className={s.clapper} cx="40" cy="147" r="10" />
        <path d="M5 146C28 132 6 101 40 99C74 101 52 132 75 146Z" />
        <rect x="4" y="142" width="72" height="6" rx="3" />
        <path d="M14 136H66M21 111H59M20 116H60" strokeWidth="2" />
      </g>
    </svg>
  );
}

function Motif({ motion, initials }: { motion: Motion; initials: string }) {
  switch (motion) {
    case "scroll":
      return (
        <div className={s.scroll}>
          <i />
          {initials}
          <i />
        </div>
      );
    case "snow":
    case "mist":
      return (
        <>
          <div className={s.haze} />
          <div className={s.haze} />
          <div className={s.window}>
            {motion === "snow" ? <Snowflake strokeWidth={1} /> : <Sprout strokeWidth={1} />}
            {initials}
          </div>
        </>
      );
    case "bow":
      return (
        <div className={s.ribbon}>
          {[0, 1].map((i) => (
            <div key={i} className={s.silk}>
              <svg viewBox="0 0 140 175">
                <defs>
                  <linearGradient id={"satin" + i} x2="0.7" y2="1">
                    <stop stopColor="#570521" />
                    <stop offset=".32" stopColor="#c83d59" />
                    <stop offset=".55" stopColor="#7a0527" />
                    <stop offset=".82" stopColor="#e76c83" />
                    <stop offset="1" stopColor="#6c0d2e" />
                  </linearGradient>
                </defs>
                <path
                  fill={"url(#satin" + i + ")"}
                  d="M134 68C61 45 112 123 23 138L47 148L43 172Q90 160 97 112Q97 83 134 82"
                />
                <path fill={"url(#satin" + i + ")"} d="M137 72Q29 -39 9 21C-8 90 51 80 137 80Z" />
                <path fill="#5d0722" d="M123 73Q9 41 15 60Q25 78 123 73" />
              </svg>
            </div>
          ))}
          <i />
        </div>
      );
    case "lamps":
      return <Diya />;
    case "postcard":
      return (
        <div className={s.postcard}>
          <SunMedium strokeWidth={1.2} />
          <i />
          <span>{initials}</span>
        </div>
      );
    case "tide":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <div className={s.wave} key={i}>
              <svg viewBox="0 0 200 40" preserveAspectRatio="none">
                <path fill="currentColor" d="M0 16Q25 0 50 16T100 16T150 16T200 16V41H0Z" />
              </svg>
            </div>
          ))}
          <div className={s.sun}>
            <SunMedium strokeWidth={0.8} />
            {initials}
          </div>
        </>
      );
    case "pleat":
      return (
        <>
          <div className={s.kasavu} />
          <div className={s.kasavu} />
          <div className={s.coin}>{initials}</div>
        </>
      );
    case "vinyl":
      return (
        <div className={s.album}>
          <div className={s.record}>
            <span>{initials}</span>
          </div>
          <div className={s.sleeve} />
        </div>
      );
    case "fan":
      return (
        <div className={s.fan}>
          {Array.from({ length: 15 }, (_, i) => (
            <i key={i} style={{ "--angle": (i - 7) * 11 + "deg" } as CSSProperties}>
              <Flower2 strokeWidth={1.25} />
            </i>
          ))}
          <b />
        </div>
      );
    case "bells":
      return (
        <div className={s.bells}>
          <svg width="0" height="0">
            <defs>
              <linearGradient id="bell-metal">
                <stop stopColor="#9a5313" />
                <stop offset=".35" stopColor="#ffefb4" />
                <stop offset=".6" stopColor="#d89027" />
                <stop offset=".89" stopColor="#ffe28a" />
                <stop offset="1" stopColor="#bd6c16" />
              </linearGradient>
            </defs>
          </svg>
          <Bell />
          <Bell />
          <Bell />
        </div>
      );
    case "moon":
      return <div className={s.moon} />;
  }
}

export function AtelierOpening({ motion, names }: { motion: Motion; names: string[] }) {
  const initials = names.map((n) => Array.from(n.trim())[0]).join(" · ");
  return (
    <div aria-hidden className={s.stage} data-effect={motion}>
      <Motif motion={motion} initials={initials} />
      {/* Fixed seeds avoid hydration jumps and keep the recorded previews faithful. */}
      {Array.from({ length: 24 }, (_, i) => (
        <i
          className={s.fleck}
          key={i}
          style={
            {
              left: ((i * 37) % 99) + "%",
              "--delay": ((i * 13) % 24) / 10 + "s",
              "--dx": (i % 2 ? 1 : -1) * (4 + (i % 12)) + "cqw",
              "--size": 0.6 + (i % 5) * 0.24 + "cqw",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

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

function Kite({ a, b }: { a: string; b: string }) {
  return (
    <svg viewBox="-50 -75 100 200">
      <path
        d="M0 63q15 18 0 36t0 36"
        fill="none"
        stroke={b}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path fill={a} d="M-9 76 9 86V74L-9 84ZM-9 112l18 10v-12l-18 10Z" />
      <path fill={a} d="M0-70 43-8 0 63-43-8Z" />
      <path fill={b} d="M0-70 43-8 0 63Z" />
      <path
        d="M0-70V63M-43-8Q0-34 43-8"
        fill="none"
        stroke="#fff8e6"
        strokeOpacity=".7"
        strokeWidth="1.4"
      />
    </svg>
  );
}
/** Kites that climb from the rooftops: x and y of where each settles, width, tilt, two colours. */
const kiteFlock = [
  [20, 27, 10, -14, "#e64980", "#c2255c"],
  [46, 9, 7.5, 9, "#22b8cf", "#0c8599"],
  [92, 42, 9, 18, "#ffd43b", "#f59f00"],
  [9, 67, 8, -10, "#9775fa", "#6741d9"],
  [91, 79, 7, 14, "#69db7c", "#2f9e44"],
  [11, 109, 9, 12, "#ffa94d", "#f76707"],
  [89, 113, 8, -16, "#e64980", "#c2255c"],
  [34, 134, 6, -8, "#ffd43b", "#f59f00"],
  [65, 137, 6, 10, "#22b8cf", "#0c8599"],
] as const;

function petal(inner: number, outer: number, width: number) {
  const reach = outer - inner;
  return (
    `M0 ${-inner}C${width} ${-inner - reach * 0.3} ${width * 0.9} ${-outer + reach * 0.28} 0 ${-outer}` +
    `C${-width * 0.9} ${-outer + reach * 0.28} ${-width} ${-inner - reach * 0.3} 0 ${-inner}Z`
  );
}
/** The rangoli's rings, the innermost first: petals, inner and outer radius, width, turn, colour. */
const rangoliRings = [
  [8, 22, 50, 13, 0, "#f59f00"],
  [12, 40, 76, 14, 15, "#e64980"],
  [16, 66, 102, 14, 0, "#0b7285"],
] as const;

function Lantern() {
  return (
    <svg viewBox="-55 -60 110 115">
      <path fill="url(#lantern-paper)" d="M-30 44H30L46-8Q50-52 0-54Q-50-52-46-8Z" />
      <path
        d="M-16 44-24-20Q-24-50 0-54M16 44 24-20Q24-50 0-54"
        fill="none"
        stroke="#b6451c"
        strokeOpacity=".35"
        strokeWidth="1.5"
      />
      <ellipse cy="44" rx="30" ry="5" fill="#7a2c10" />
      <ellipse cy="38" rx="14" ry="12" fill="#fff6cf" fillOpacity=".9" />
    </svg>
  );
}
/** Lanterns that keep rising: x, width, seconds to cross the sky, sideways drift, head start. */
const lanternFlock = [
  [8, 6.5, 19, 5, 0],
  [18, 4, 24, -4, 7],
  [27, 3, 27, 6, 15],
  [91, 6, 21, -6, 3],
  [82, 4.4, 25, 4, 11],
  [73, 3, 28, -5, 19],
  [42, 2.6, 30, 3, 9],
  [58, 2.4, 31, -3, 22],
  [4, 4.8, 22, 7, 13],
  [96, 5, 23, -8, 17],
] as const;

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
    case "kites":
      return (
        <>
          {kiteFlock.map(([x, y, width, tilt, a, b], i) => (
            <div
              className={s.kite}
              key={i}
              style={
                {
                  "--x": x + "cqw",
                  "--y": y + "cqw",
                  "--w": width + "cqw",
                  "--tilt": tilt + "deg",
                  "--delay": 0.35 + ((i * 5) % 9) * 0.16 + "s",
                } as CSSProperties
              }
            >
              <Kite a={a} b={b} />
            </div>
          ))}
          <div className={s.heroKite}>
            <Kite a="#f0568a" b="#c2255c" />
            <span>{initials}</span>
          </div>
        </>
      );
    case "rangoli":
      return (
        <div className={s.rangoli}>
          <svg viewBox="-110 -110 220 220">
            <g className={s.turn}>
              <circle className={s.guide} r="106" />
              {rangoliRings.map(([count, inner, outer, width, turn, colour], ring) => (
                <g key={ring} style={{ "--i": ring, "--fill": colour } as CSSProperties}>
                  {Array.from({ length: count }, (_, i) => (
                    <path
                      key={i}
                      pathLength={1}
                      transform={"rotate(" + ((i * 360) / count + turn) + ")"}
                      d={petal(inner, outer, width)}
                    />
                  ))}
                </g>
              ))}
              <circle className={s.heart} r="22" />
            </g>
          </svg>
          <span>{initials}</span>
        </div>
      );
    case "lanterns":
      return (
        <>
          <svg width="0" height="0">
            <defs>
              <linearGradient id="lantern-paper" x2="0" y2="1">
                <stop stopColor="#e2622b" />
                <stop offset=".55" stopColor="#f79a3e" />
                <stop offset="1" stopColor="#ffe49a" />
              </linearGradient>
            </defs>
          </svg>
          {lanternFlock.map(([x, width, time, drift, start], i) => (
            <div
              className={s.lantern}
              key={i}
              style={
                {
                  "--x": x + "cqw",
                  "--w": width + "cqw",
                  "--time": time + "s",
                  "--dx": drift + "cqw",
                  "--delay": -start + "s",
                } as CSSProperties
              }
            >
              <Lantern />
            </div>
          ))}
          <div className={s.heroLantern}>
            <Lantern />
            <span>{initials}</span>
          </div>
        </>
      );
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

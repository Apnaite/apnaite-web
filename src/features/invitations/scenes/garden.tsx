import { useId, type CSSProperties } from "react";
import type { SixthPlace } from "./content";
import { Fireworks } from "./fireworks";
import { Plumage } from "./plumage";
import { Rangoli } from "./rangoli";
import s from "./garden.module.css";

function Lantern() {
  const id = useId();
  return (
    <svg viewBox="0 0 100 132" fill="none" strokeLinecap="round">
      <defs>
        <radialGradient id={id} cx=".5" cy=".94" r=".94">
          <stop stopColor="#fffde0" />
          <stop offset=".28" stopColor="#ffdf80" />
          <stop offset=".65" stopColor="#fa9c43" />
          <stop offset="1" stopColor="#c34b32" />
        </radialGradient>
      </defs>
      <path
        d="M21 113 6 39C-1 1 101-4 94 39L79 113Z"
        fill={"url(#" + id + ")"}
        stroke="#ffcc77"
        strokeWidth="1.6"
      />
      <path
        d="M25 111 16 38Q13 20 33 13M75 111 84 38Q87 20 67 13M39 112 35 36Q35 18 40 12M61 112 65 36Q65 18 60 12"
        stroke="#993d25"
        opacity=".42"
      />
      <path
        d="M7 38Q50 10 93 38M10 50Q50 25 90 50M11 61Q50 39 89 61M14 73Q50 53 86 73M16 84Q50 67 84 84M18 94Q50 81 82 94"
        stroke="#ffdc86"
        opacity=".55"
      />
      <ellipse cx="50" cy="113" rx="29" ry="7.4" fill="#c15a27" stroke="#ffdb78" strokeWidth="2" />
      <ellipse cx="50" cy="112" rx="21" ry="4.5" fill="#fff092" />
      <path d="M50 83C50 94 70 111 50 116 35 116 43 98 50 83Z" fill="#fffbc0" />
      <path d="M37 49Q48 47 50 37 52 47 63 49 52 51 50 62 48 51 37 49Z" fill="#fff2ae" />
      <path d="M22 114Q50 129 78 114" stroke="#c37a36" strokeWidth="2" />
    </svg>
  );
}

// The wings of the seal turn independently as the letter opens.
function LotusSeal() {
  return (
    <svg viewBox="0 0 132 128" fill="none">
      <path
        d="M30 79 15 124 31 116 39 128 55 84M101 79 119 123 100 116 93 127 76 84"
        fill="#d58d86"
        stroke="#b46a59"
      />
      <path d="M25 115 37 78M109 115 95 78" stroke="#ffceac" strokeWidth="2" />
      <path
        d="M65 4C85 8 101 7 111 30S122 71 106 90 72 112 54 108 12 95 13 68 12 32 27 17 46 0 65 4Z"
        fill="#a44347"
        stroke="#d48a64"
        strokeWidth="2"
      />
      <circle cx="65" cy="56" r="46" stroke="#f6bc80" fill="#bd5753" strokeWidth="2" />
      <circle cx="65" cy="56" r="41" stroke="#f3bc90" strokeWidth="2.4" strokeDasharray="1 4" />
      <g stroke="#ffdda4" strokeWidth="1.9" fill="#ba4b4d">
        {[-68, 68, -38, 38, 0].map((a) => (
          <g key={a} data-lobe={a} style={{ transform: "rotate(" + a + "deg)" }}>
            <path d="M65 74Q43 59 65 32Q87 59 65 74Z" />
            <path d="M65 74V50" />
          </g>
        ))}
        <path d="M45 80Q65 75 85 80M54 85H76" />
      </g>
    </svg>
  );
}

function Starburst() {
  return (
    <svg viewBox="0 0 240 80" fill="#ffdc89">
      <path data-spark-line="" d="M6 41H88M152 41H234" stroke="#edc479" />
      <path d="M0 41 7 38 14 41 7 44ZM226 41 233 38 240 41 233 44ZM72 41 78 37 84 41 78 45ZM156 41 162 37 168 41 162 45Z" />
      <g data-sun="">
        <circle
          cx="120"
          cy="41"
          r="25"
          stroke="#ffca66"
          fill="none"
          strokeDasharray="1 4"
          strokeWidth="2.4"
        />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 30 + " 120 41)"}
            d={i % 2 ? "M120 37 118 27 120 20 122 27Z" : "M120 37 117 23 120 4 123 23Z"}
          />
        ))}
        <circle cx="120" cy="41" r="7" fill="#ffc255" stroke="#fff7bd" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function GardenTrim({ place, act }: { place: SixthPlace; act: string }) {
  const finale = act === "finale";
  const full = finale || act === "vows" || act === "welcome";
  if (act === "reply") return null;
  return (
    <>
      {place === "lotus" && (
        <>
          <i aria-hidden data-wing="left" />
          <i aria-hidden data-wing="right" />
        </>
      )}
      <div
        aria-hidden
        className={s.crest}
        data-crest={place}
        data-farewell={finale ? place : undefined}
      >
        {place === "rangoli" && <Rangoli full={full} />}
        {place === "mor" && <Plumage full={full || act === "story"} />}
        {place === "lotus" && <LotusSeal />}
        {place === "jashn" && <Starburst />}
        {place === "akash" && (
          <>
            {finale && <Lantern />}
            <Lantern />
            {finale && <Lantern />}
          </>
        )}
      </div>
    </>
  );
}

function Breeze({ place }: { place: "lotus" | "mor" | "rangoli" }) {
  return (
    <div className={s.breeze}>
      {Array.from({ length: 14 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: (i % 2 === 0 ? 2 + ((i * 13) % 19) : 98 - ((i * 13) % 19)) + "%",
              animationDelay: -i * 3.17 + "s",
              animationDuration: 9 + ((i * 7) % 9) + "s",
              "--turn": i % 2 === 0 ? "329deg" : "-304deg",
            } as CSSProperties
          }
          data-particle={place}
        />
      ))}
    </div>
  );
}

export function GardenStage({ place }: { place: SixthPlace }) {
  return (
    <div className={s.view} data-painting={place}>
      <div className={s.paint} />
      {place === "jashn" ? (
        <Fireworks />
      ) : place === "akash" ? (
        <div className={s.sky}>
          {[6, 88, 15, 80, 3, 91, 10, 84].map((x, i) => (
            <div
              className={s.light}
              key={x}
              style={
                {
                  left: x + "%",
                  top: 63 + ((i * 19) % 70) + "%",
                  width: 3 + ((i * 5) % 7) + "%",
                  "--rise": 86 + i * 6 + "svh",
                  "--t": -i * 2.61 + "s",
                } as CSSProperties
              }
            >
              <Lantern />
            </div>
          ))}
        </div>
      ) : (
        <>
          <Breeze place={place} />
          {place === "rangoli" && (
            <div className={s.petals}>
              <Rangoli />
              <Rangoli />
            </div>
          )}
          {place === "lotus" && <div className={s.sunrise} />}
          {place === "mor" && <div className={s.canopy} />}
        </>
      )}
      {place === "akash" && <div className={s.reflections} />}
    </div>
  );
}

import type { CSSProperties } from "react";
import type { FifthPlace } from "./content";
import { PrintFan } from "./print-fan";
import { TempleBells } from "./temple-bells";
import { Turntable } from "./turntable";
import s from "./festival.module.css";

// A block with two passes of ink. Also used for the small registration
// marks that appear before each new impression in Rangrez.
function Block() {
  return (
    <svg viewBox="-52 -52 104 104" fill="none">
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 36 + ")"}>
          <path d="M0 -38Q-5 -46 0 -50Q5 -46 0 -38" fill="#256c49" />
          <path
            d="M0 -6 C-24 -23 -4 -45 0 -40 C14 -37 14 -16 0 -6"
            stroke="#ffda52"
            fill="#b81246"
          />
          <path d="M0 -9Q-11 -24 0 -33Q12 -24 0 -9" fill="#f14d46" stroke="#ffb522" />
          <path d="M0 -30V-15" stroke="#ffe27b" strokeWidth="1.4" />
        </g>
      ))}
      <circle r="15" fill="#156347" stroke="#ffe171" strokeWidth="1.8" />
      <circle r="10.5" fill="#ffbc24" stroke="#fff49e" strokeWidth="3" strokeDasharray="2 4" />
      <circle r="6" fill="#9e1434" />
    </svg>
  );
}

function Lily() {
  return (
    <svg viewBox="0 0 188 108" fill="none" stroke="#eee5ff" strokeWidth="1">
      <ellipse cx="94" cy="88" rx="88" ry="13" opacity=".45" strokeDasharray="38 5 26 8" />
      <ellipse cx="94" cy="88" rx="65" ry="6" opacity=".72" />
      {[-75, 75, -49, 49, -25, 25, 0].map((angle, i) => (
        <g
          key={angle}
          data-petal={angle}
          className={s.petal}
          style={{ transform: "rotate(" + angle + "deg)" }}
        >
          <path
            d="M94 88C61 62 84 32 94 9C104 31 128 59 94 88Z"
            fill={["#847ac0", "#9089c9", "#ada6df", "#bcb5ee", "#d5cffc", "#e7dcff", "#fff8e4"][i]}
          />
          <path d="M94 88Q99 55 94 9Q119 64 94 88" fill="#6f6ab6" opacity=".23" stroke="none" />
        </g>
      ))}
      <path d="M69 80Q94 51 119 80Q94 95 69 80" stroke="#ffe9af" fill="#dcb879" />
      <path d="M94 89Q63 90 44 63Q84 61 94 89Q108 61 144 63Q129 91 94 89" fill="#dfd9ff" />
    </svg>
  );
}

function PaperKite({ color, shade }: { color: string; shade: string }) {
  return (
    <svg viewBox="-50 -5 100 180" fill="none" strokeLinecap="round">
      <path d="M0 94 C-28 110 35 133 -6 171" stroke={shade} strokeWidth="1.5" />
      <path fill={shade} d="M-5 109 13 115 10 102 -5 118Z M3 146 22 152 23 138 2 156Z" />
      <path d="M0 1L45 43 0 99 -45 43Z" fill={color} stroke={shade} />
      <path d="M0 1 45 43 0 99Z" fill={shade} />
      <path d="M-44 43Q0 6 44 43M0 1V99" stroke="#ffedc2" strokeWidth="1.4" />
      <path d="M0 67 18 49 0 32 -18 49Z" fill="#ffdf88" />
      <path d="M0 58 9 49 0 40 -9 49Z" fill={shade} />
      <path d="M0 90 -15 106 0 102 15 106Z" fill={color} />
    </svg>
  );
}

const kiteColors = [
  ["#eb4080", "#951946"],
  ["#ffae33", "#e56122"],
  ["#40b7b0", "#086f7c"],
  ["#8e5cca", "#552574"],
  ["#f86b56", "#c9255d"],
  ["#2694ca", "#14507f"],
] as const;

// x and y are percentages of the sky. Keep the central reading column clear.
const positions = [
  [8, 29, 14],
  [87, 14, -11],
  [23, 65, 18],
  [92, 74, -27],
  [67, 92, -18],
  [14, 98, 21],
];

function Sky() {
  return (
    <>
      <div className={s.clouds} />
      <div className={s.flock}>
        {positions.map(([x, y, r], i) => (
          <div
            key={i}
            className={s.kite}
            style={
              {
                left: x + "%",
                top: y + "%",
                rotate: r + "deg",
                "--delay": -i * 1.92 + "s",
                "--swirl": (i % 2 ? -1 : 1) * (3 + i) + "vw",
                "--ascent": 24 + i * 7 + "svh",
              } as CSSProperties
            }
          >
            <PaperKite color={kiteColors[i][0]} shade={kiteColors[i][1]} />
          </div>
        ))}
      </div>
    </>
  );
}

function Dots({ petals = false }: { petals?: boolean }) {
  return (
    <div className={petals ? s.flowers : s.stars}>
      {Array.from({ length: petals ? 15 : 26 }, (_, i) => (
        <i
          key={i}
          style={{
            left: petals ? (i % 2 ? 96 - (i % 9) : 4 + (i % 9)) + "%" : ((i * 43) % 98) + "%",
            top: petals ? undefined : ((i * 17) % 88) + "%",
            animationDelay: -(i * 2.17) + "s",
            animationDuration: (petals ? 9 + (i % 5) : 3 + (i % 4)) + "s",
          }}
        />
      ))}
    </div>
  );
}

export function FestivalStage({ place }: { place: FifthPlace }) {
  return (
    <div className={s.stage} data-view={place}>
      <div className={s.art} />
      {place === "vinyl" && (
        <>
          <div className={s.spotlights}>
            <i />
            <i />
          </div>
          <div className={s.record}>
            <Turntable />
          </div>
        </>
      )}
      {place === "rangrez" && (
        <div className={s.blocks}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <Block />
            </div>
          ))}
        </div>
      )}
      {place === "champaa" && (
        <>
          <div className={s.lamps}>
            <i />
            <i />
          </div>
          <Dots petals />
        </>
      )}
      {place === "chand" && (
        <>
          <Dots />
          <div className={s.moon} />
          <div className={s.glimmer} />
        </>
      )}
      {place === "patang" && <Sky />}
    </div>
  );
}

function Equalizer() {
  return (
    <div className={s.equalizer}>
      {Array.from({ length: 21 }, (_, i) => (
        <i
          key={i}
          style={{ height: 28 + ((i * 23) % 72) + "%", animationDelay: -i * 0.27 + "s" }}
        />
      ))}
    </div>
  );
}

function Jasmine() {
  return (
    <svg viewBox="-51 -51 102 102" fill="#fff3c9" stroke="#eab968" strokeWidth=".9">
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={"rotate(" + a + ")"}>
          <path d="M0 0Q-29 -16 -4 -42L1 -50Q26 -34 0 0" />
          <path d="M0 0Q-7 -23 1 -43" fill="none" />
        </g>
      ))}
      <circle r="9" fill="#cc8635" stroke="#ffce6a" strokeWidth="5" strokeDasharray="2 2" />
    </svg>
  );
}

export function FestivalTrim({ place, act }: { place: FifthPlace; act: string }) {
  // Alternate full illustrations and small marks on the more compact leaves.
  const full = ["welcome", "story", "vows", "album", "venue", "finale"].includes(act);
  switch (place) {
    case "vinyl":
      return (
        <div aria-hidden className={s.deco} data-grooves="">
          <svg viewBox="0 0 250 36" fill="none" stroke="currentColor" strokeWidth="1.15">
            <path d="M0 8H92L114 30H136L158 8H250M14 14H89L107 32M236 14H161L143 32M27 20H86L97 31M223 20H164L153 31M103 4H147L125 33Z" />
            <path d="M125 34 119 0H131ZM125 34 104 4H111L125 34 139 4H146Z" fill="currentColor" />
          </svg>
        </div>
      );
    case "rangrez":
      return full ? (
        <div aria-hidden className={s.fan}>
          <PrintFan />
        </div>
      ) : (
        <div aria-hidden className={s.ink} data-blocks="">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <Block />
            </div>
          ))}
        </div>
      );
    case "champaa":
      return full ? (
        <div aria-hidden data-garland="" className={s.bells}>
          <TempleBells />
        </div>
      ) : (
        <div aria-hidden className={s.jasmine} data-jasmine="">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i}>
              <Jasmine />
            </div>
          ))}
        </div>
      );
    case "chand":
      return (
        <div aria-hidden className={s.pool}>
          {act !== "reply" && (
            <div className={s.ripple} data-ripple="">
              <i />
              <i />
              <i />
            </div>
          )}
          {act !== "finale" && (
            <div data-lily="" className={s.lily}>
              <Lily />
            </div>
          )}
        </div>
      );
    case "patang":
      return act === "finale" ? null : (
        <div aria-hidden className={s.string}>
          <svg viewBox="0 0 320 104" fill="none">
            <path
              d="M-2 93C22 -8 114 116 147 66C184 5 69 23 137 74Q176 100 249 22"
              stroke="#a44861"
              strokeWidth="1.3"
              strokeDasharray="3 4"
            />
          </svg>
          <div data-flying="">
            <PaperKite color={full ? "#e84674" : "#0ab4af"} shade={full ? "#b61b4b" : "#137681"} />
          </div>
        </div>
      );
  }
}

export function FestivalFinale({ place }: { place: FifthPlace }) {
  return (
    <div aria-hidden className={s.last} data-farewell={place}>
      {place === "vinyl" && <Equalizer />}
      {place === "chand" && <Lily />}
      {place === "champaa" && <Jasmine />}
      {place === "rangrez" && <Block />}
      {place === "patang" && (
        <>
          <PaperKite color="#eb4080" shade="#951946" />
          <PaperKite color="#40b7b0" shade="#086f7c" />
        </>
      )}
    </div>
  );
}

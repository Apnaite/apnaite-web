"use client";

import { useId, type CSSProperties } from "react";
import type { LeafProps } from "../scenes/illustrated-journey";
import s from "./programme.module.css";

const paintings = [
  { match: /meh[ae]?ndi|haldi|henna|turmeric/i, file: "mehendi" },
  { match: /sangeet|dance|music/i, file: "sangeet" },
  { match: /wedding|vivah|phera|nikah|ceremony|shaadi/i, file: "wedding" },
  { match: /reception|dinner|cocktail/i, file: "reception" },
];

// Keep Neel's original cusped miniature. Colour seeps across the blue underprint
// from a different point on each painting as the gold contour is drawn.
const arch =
  "M150 7 C140 21 121 13 107 34 Q79 19 63 52 Q35 51 32 81 Q5 94 17 124 Q6 133 6 151 V293 H294 V151 Q294 133 283 124 Q295 94 268 81 Q265 51 237 52 Q221 19 193 34 C179 13 160 21 150 7Z";

function Miniature({ painting }: { painting: string }) {
  const id = useId();
  return (
    <svg className={s.miniature} viewBox="0 0 300 300">
      <defs>
        <clipPath id={id + "-arch"}>
          <path d={arch} />
        </clipPath>
        <linearGradient id={id + "-leaf"} x1="0" y1="0" x2="1" y2=".5">
          <stop stopColor="#895318" />
          <stop offset=".23" stopColor="#f8d991" />
          <stop offset=".5" stopColor="#9d631f" />
          <stop offset=".76" stopColor="#fff0ad" />
          <stop offset="1" stopColor="#9a5e20" />
        </linearGradient>
        <image
          id={id + "-art"}
          href={"/images/invitation-templates/jaipur/" + painting + ".webp"}
          width="300"
          height="300"
        />
      </defs>
      <path d={arch} fill="#153458" stroke="var(--gold)" strokeWidth="10" />
      <path d={arch} fill="none" stroke="var(--paper)" strokeWidth="8" />
      <g clipPath={`url(#${id}-arch)`}>
        <use href={"#" + id + "-art"} opacity=".52" style={{ filter: "grayscale(1)" }} />
        <use data-dye={painting} href={"#" + id + "-art"} />
        <g data-light="">
          <Illumination painting={painting} />
        </g>
      </g>
      <path
        d={arch}
        fill="none"
        stroke={`url(#${id}-leaf)`}
        strokeWidth="4"
        pathLength="1"
        strokeDasharray="1"
        data-trace=""
      />
    </svg>
  );
}

// Draw one side of the floral block, then print its reflection on the other.
function Spray() {
  const id = useId();
  return (
    <svg viewBox="0 0 320 124" className={s.spray}>
      <defs>
        <g id={id}>
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            d="M160 112Q94 116 79 68Q65 20 26 49C6 66 33 89 45 69Q51 58 40 55Q32 54 33 63M87 85Q80 53 106 36M125 106Q98 106 65 95Q34 86 18 109"
          />
          <path
            fill="currentColor"
            d="M81 72Q66 45 67 24Q82 36 81 72M79 72Q71 58 58 55Q59 78 88 84M95 94Q70 77 49 87Q66 94 95 94M100 98Q84 76 108 58Q102 78 100 98M135 109Q109 84 114 68Q140 81 135 109M86 101Q59 100 47 120Q64 119 86 101"
          />
          <path
            stroke="var(--gold)"
            strokeWidth="1.6"
            fill="none"
            d="M135 108L118 76M86 82L64 61M79 58L70 32M81 103L54 116"
          />
          <g transform="translate(106,34)">
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + 45 * i + ")"}
                d="M0 -4Q-13 -20 0 -26Q13 -21 0 -4"
                fill="var(--petal)"
                stroke="var(--paper)"
                strokeWidth="1.1"
              />
            ))}
            <circle r="7" fill="var(--gold)" stroke="var(--paper)" strokeWidth="2" />
            <circle r="2.2" fill="currentColor" />
          </g>
          <path
            fill="var(--petal)"
            d="M56 37Q31 32 23 9Q44 9 56 37M55 37Q51 10 63 5Q73 27 55 37M35 39Q22 24 6 30Q15 44 35 39M43 63Q43 53 34 57Q30 63 37 68Z"
          />
          {[
            [21, 85],
            [54, 104],
            [81, 15],
            [134, 56],
            [144, 91],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.8" fill="var(--gold)" />
          ))}
        </g>
      </defs>
      <use href={"#" + id} data-sprig="-1" />
      <g transform="translate(320 0) scale(-1 1)">
        <use href={"#" + id} data-sprig="1" />
      </g>
      <path
        data-bud=""
        fill="var(--petal)"
        d="M160 104Q128 82 133 65Q147 71 160 104Q173 71 187 65Q190 82 160 104M160 97Q136 60 160 29Q184 60 160 97"
      />
      <path d="M160 108V55" stroke="var(--gold)" strokeWidth="2" />
    </svg>
  );
}

// A pair of hand-printed parakeets carry the invitation to the hosts.
function Messengers() {
  const id = useId();
  return (
    <svg className={s.birds} viewBox="0 0 320 192">
      <defs>
        <g id={id}>
          <path
            d="M160 149Q112 121 61 133Q24 142 17 113M86 131Q67 107 45 108"
            fill="none"
            stroke="var(--gold)"
            strokeWidth="2"
          />
          <path
            d="M48 135Q19 157 9 144Q22 129 48 135M34 128Q5 131 4 102Q27 103 34 128M67 115Q51 89 33 101Q43 116 67 115M96 132Q76 147 87 161Q100 156 96 132M130 137Q99 136 104 160Q124 160 130 137"
            fill="var(--petal)"
          />
          <g fill="none" stroke="var(--gold)" strokeWidth="2.5">
            <path d="M103 105L112 132L119 136M117 105L123 135L130 138" />
          </g>
          <path
            fill="#79a39a"
            stroke="currentColor"
            strokeWidth="1.4"
            d="M129 58Q158 118 105 119L32 180L49 141L82 97Q94 82 94 54Q94 24 120 25Q145 25 143 49Z"
          />
          <path
            fill="var(--petal)"
            d="M138 39Q156 40 153 58L142 53L137 60Z"
            stroke="var(--gold)"
            strokeWidth="1"
          />
          <circle cx="126" cy="41" r="5.9" fill="currentColor" />
          <circle cx="127" cy="41" r="3.4" fill="var(--paper)" />
          <path d="M95 51Q114 73 134 62" stroke="var(--paper)" strokeWidth="5" fill="none" />
          <path
            fill="var(--paper)"
            stroke="var(--gold)"
            strokeWidth="2"
            d="M118 79Q116 116 46 143Q46 120 79 90Q104 62 118 79Z"
          />
          <path
            d="M58 132L99 89M70 128L108 90M72 115L89 91"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M58 55Q20 54 15 27Q42 20 58 55M60 54Q38 24 65 7Q86 27 60 54M58 58Q30 87 13 59Q34 50 58 58M64 57Q86 24 91 28Q97 50 64 57"
            fill="var(--gold)"
          />
          <circle
            cx="60"
            cy="57"
            r="8.5"
            fill="var(--petal)"
            stroke="var(--paper)"
            strokeWidth="2"
          />
          <path
            d="M60 69Q64 90 40 78Q51 78 50 87"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </g>
      </defs>
      <use href={"#" + id} data-bird="-1" />
      <g transform="translate(320 0) scale(-1 1)">
        <use href={"#" + id} data-bird="1" />
      </g>
      <g data-letter="">
        <path d="M160 144V83" stroke="var(--gold)" strokeDasharray="2 5" strokeWidth="2.5" />
        <path d="M140 68H180V96H140Z" fill="currentColor" stroke="var(--gold)" strokeWidth="2" />
        <path d="M140 68L160 86L180 68" stroke="var(--petal)" fill="none" strokeWidth="2" />
        <circle cx="160" cy="85" r="5.4" fill="var(--petal)" />
      </g>
    </svg>
  );
}

function PhotoBlock() {
  return (
    <svg className={s.camera} viewBox="0 0 208 148">
      <rect
        x="6"
        y="30"
        width="196"
        height="110"
        rx="14"
        stroke="var(--gold)"
        fill="none"
        strokeWidth="1.5"
      />
      <path
        d="M25 35V23H46V35H69L78 12H130L139 35H190Q197 35 197 42V127Q197 135 188 135H20Q11 135 11 126V43Q11 35 25 35Z"
        fill="currentColor"
      />
      <path d="M12 56H196M12 115H196" stroke="var(--paper)" strokeWidth="2" />
      <circle cx="172" cy="44" r="5" fill="var(--petal)" />
      {[16, 148].map((x) => (
        <image
          key={x}
          href="/images/invitation-templates/jaipur/indigo-ink.webp"
          width="44"
          height="44"
          x={x}
          y="64"
          style={{ filter: "brightness(0) invert(.94)" }}
        />
      ))}
      <g transform="translate(104 85)">
        <circle r="48" fill="var(--paper)" />
        <circle r="41" stroke="var(--gold)" strokeWidth="4" fill="currentColor" />
        <g data-lens="">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + 36 * i + ")"}
              d="M0 -4Q-19 -26 -2 -36Q12 -26 0 -4Z"
              fill="var(--paper)"
            />
          ))}
          <circle r="12" fill="var(--petal)" stroke="currentColor" strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}

function Illumination({ painting }: { painting: string }) {
  if (painting === "wedding")
    return (
      <g transform="translate(150 218)">
        <path
          className={s.fire}
          fill="#ffe681"
          d="M-10 0C-15 -14 1 -18 -1 -36C13 -14 3 -5 12 -17Q18 -8 9 0Z"
        />
        <path className={s.fire} fill="#fffad0" d="M-6 0Q1 -12 -3 -19Q9 -10 5 0Z" />
      </g>
    );
  if (painting === "sangeet")
    return (
      <g transform="translate(188 60)">
        <g
          className={s.firework}
          stroke="#ffe8ac"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        >
          {Array.from({ length: 18 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + 20 * i + ")"}
              d={i % 2 ? "M0 -10V-20M0 -25V-26" : "M0 -12V-29M0 -34V-35"}
            />
          ))}
        </g>
      </g>
    );
  const points =
    painting === "reception"
      ? [
          [97, 50],
          [149, 76],
          [210, 50],
          [152, 39],
          [66, 231],
          [205, 241],
        ]
      : [
          [68, 201],
          [39, 239],
          [84, 178],
          [119, 156],
        ];
  return (
    <>
      {points.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            className={s.spark}
            style={{ animationDelay: -0.59 * i + "s" }}
            d="M0 -11Q0 0 8 0Q0 1 0 11Q0 0 -8 0Q0 0 0 -11Z"
            fill="#fffcd3"
          />
        </g>
      ))}
    </>
  );
}

function Stamp() {
  return (
    <div className={s.stamp}>
      <i data-imprint="" />
      <i data-block="" />
    </div>
  );
}

function Swatches({ evening }: { evening: boolean }) {
  const hues = evening ? ["#192b45", "#85274a", "#c7a051"] : ["#f6b264", "#dc806b", "#87a99a"];
  return (
    <div className={s.swatch}>
      {hues.map((hue, i) => (
        <i key={hue} data-swatch={i - 1} style={{ backgroundColor: hue }} />
      ))}
    </div>
  );
}

export function ChapterArt({ act, event }: LeafProps<"neel">) {
  const celebration = act !== "date" && event;
  const painting = celebration && paintings.find((art) => art.match.test(event.title));
  return (
    <div className={s.art} aria-hidden>
      {(act === "welcome" || act === "finale") && <Stamp />}
      {(act === "story" || (celebration && !painting)) && <Spray />}
      {act === "photos" && <PhotoBlock />}
      {act === "contact" && <Messengers />}
      {painting && <Miniature painting={painting.file} />}
      {celebration && event.outfit && <Swatches evening={event.time >= "18:00"} />}
      {act === "venue" && (
        <div className={s.palace}>
          <i data-panorama="" />
        </div>
      )}
    </div>
  );
}

export function Cloth() {
  return (
    <div className={s.loom}>
      <div className={s.weave} />
      <div className={s.petals}>
        {Array.from({ length: 12 }, (_, i) => (
          <i
            key={i}
            style={
              {
                left: ((i * 29 + 6) % 98) + "%",
                animationDuration: 6 + (i % 5) + "s",
                animationDelay: -i * 1.73 + "s",
                "--drift": (i % 2 ? 1 : -1) * (6 + i) + "cqw",
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

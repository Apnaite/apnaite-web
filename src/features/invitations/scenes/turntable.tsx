import { useId } from "react";
import s from "./turntable.module.css";

export function Turntable() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className={s.deck} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-gilt"} x1="0" y1=".2" x2="1" y2=".75">
          <stop stopColor="#563111" />
          <stop offset=".17" stopColor="#f5c778" />
          <stop offset=".28" stopColor="#fff1ba" />
          <stop offset=".52" stopColor="#98501c" />
          <stop offset=".73" stopColor="#ecac53" />
          <stop offset=".82" stopColor="#ffecae" />
          <stop offset="1" stopColor="#75401a" />
        </linearGradient>
        <radialGradient id={id + "-label"} cx=".28" cy=".21" r=".98">
          <stop stopColor="#fff4c1" />
          <stop offset=".56" stopColor="#eeb764" />
          <stop offset="1" stopColor="#a05b22" />
        </radialGradient>
        <radialGradient id={id + "-shellac"}>
          <stop offset=".3" stopColor="#090909" />
          <stop offset=".45" stopColor="#212022" />
          <stop offset=".71" stopColor="#101012" />
          <stop offset=".93" stopColor="#1d1b1a" />
          <stop offset="1" stopColor="#050405" />
        </radialGradient>
        <linearGradient id={id + "-light"} x2="1" y2="0">
          <stop stopColor="#ffebc2" stopOpacity="0" />
          <stop offset=".42" stopColor="#ffebc2" stopOpacity=".2" />
          <stop offset=".48" stopColor="#fff6e5" stopOpacity=".32" />
          <stop offset=".54" stopColor="#ffebc2" stopOpacity=".13" />
          <stop offset="1" stopColor="#ffebc2" stopOpacity="0" />
        </linearGradient>
        <path id={id + "-arm"} d="M351 42V211 Q351 224 343 235 L316 271" />
      </defs>
      <g transform="translate(184 208)">
        <circle r="179" fill="#180f0b" stroke={paint("gilt")} strokeWidth="3" />
        <circle
          r="173"
          fill="none"
          stroke={paint("gilt")}
          strokeWidth="6"
          strokeDasharray="1.5 3.03"
        />
        <circle r="168" fill={paint("shellac")} stroke={paint("gilt")} strokeWidth="2" />
        <g fill="none" stroke="#cebb9f">
          {Array.from({ length: 33 }, (_, i) => (
            <circle
              key={i}
              r={62 + 3 * i}
              strokeWidth={i % 8 === 0 ? 1.3 : 0.7}
              opacity={i % 8 === 0 ? 0.35 : 0.19}
            />
          ))}
        </g>
        {/* Stationary reflections over the turning label and runout marks. */}
        {[-44, 136, 68, 248].map((angle, i) => (
          <path
            key={angle}
            d="M0 0 -67 -151 A165 165 0 0 1 67 -151Z"
            transform={`rotate(${angle})`}
            fill={paint("light")}
            opacity={i < 2 ? 1 : 0.47}
          />
        ))}
        <circle r="58" fill="#0d0b09" stroke="#615141" />
        <circle r="52" fill={paint("label")} stroke="#f9cc78" strokeWidth="2" />
        <g className={s.record} fill="none">
          <g stroke="#ffe4ae" opacity=".46">
            <circle r="157" strokeDasharray="46 11 17 423" strokeWidth="1.4" />
            <circle r="121" strokeDasharray="21 9 6 495" transform="rotate(125)" />
            <circle r="87" strokeDasharray="68 500" transform="rotate(-72)" />
            <circle r="56" strokeDasharray="32 5 5 313" />
          </g>
          <g stroke="#522a12">
            <circle r="48" />
            <circle r="44" strokeDasharray="1 2.46" strokeWidth="2.4" />
            <circle cx="-12" r="17" strokeWidth="3" />
            <circle cx="12" r="17" strokeWidth="3" />
            <path d="M-24 -16 -12 -29 0 -16 12 -29 24 -16M-15 23 0 32 15 23M-14 29 0 37 14 29" />
            <path fill="#522a12" d="M-7 -29 0 -36 7 -29 0 -19ZM-3 22 0 19 3 22 0 25Z" />
          </g>
        </g>
        <circle r="4.5" fill={paint("gilt")} stroke="#210f08" strokeWidth="2" />
      </g>
      <circle cx="351" cy="67" r="30" fill="#1e130d" stroke={paint("gilt")} strokeWidth="3" />
      <circle
        cx="351"
        cy="67"
        r="24"
        fill="none"
        stroke="#dfb274"
        strokeWidth="4"
        strokeDasharray="1 3.19"
      />
      <g className={s.arm}>
        <use
          href={"#" + id + "-arm"}
          x="4"
          y="6"
          stroke="#080304"
          strokeOpacity=".6"
          strokeWidth="12"
          fill="none"
        />
        <use href={"#" + id + "-arm"} stroke="#7d491e" strokeWidth="10" fill="none" />
        <use href={"#" + id + "-arm"} stroke="#eab256" strokeWidth="7" fill="none" />
        <use href={"#" + id + "-arm"} x="-1.5" stroke="#fff3c5" strokeWidth="2" fill="none" />
        <rect x="337" y="16" width="28" height="26" rx="5" fill={paint("gilt")} stroke="#251812" />
        <path d="M338 21H364M338 37H364" stroke="#61391a" strokeWidth="2" />
        <circle cx="351" cy="67" r="19" fill={paint("gilt")} />
        <circle cx="351" cy="67" r="12" fill="#181619" stroke="#512c14" />
        <circle cx="351" cy="67" r="6" fill={paint("label")} />
        <path d="M348 70 354 64" stroke="#4a301e" strokeWidth="2" />
        <g transform="translate(315 272) rotate(37)">
          <path
            d="M6 -18H23Q27 -18 27 -11"
            fill="none"
            stroke="#ffd582"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-7 -34H7L11 -1L0 6 -11 -1Z"
            fill={paint("gilt")}
            stroke="#231709"
            strokeWidth="2"
          />
          <path d="M-4 -26H4L6 -6H-6Z" fill="#20150f" />
          <circle cy="-19" r="2.4" fill="#f5d39a" />
        </g>
      </g>
    </svg>
  );
}

import { useId } from "react";
import s from "./kayal.module.css";

export function Kayal() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const cabin = "M114 37Q125 25 157 25L352 24Q420 24 429 77L430 103H210V60Z";
  const canopy =
    "M64 57Q63 35 99 31Q131 28 192 32Q232 34 241 61L242 105H220V70Q220 60 211 59L157 58Q103 25 64 57Z";
  return (
    <svg
      className={s.kayal}
      viewBox="0 0 480 160"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={id + "-reed"} x2=".08" y2="1">
          <stop stopColor="#ffdf8c" />
          <stop offset=".28" stopColor="#d3943d" />
          <stop offset=".53" stopColor="#ffdc7f" />
          <stop offset=".78" stopColor="#d08a35" />
          <stop offset="1" stopColor="#985022" />
        </linearGradient>
        <linearGradient id={id + "-teak"} x2="0" y2="1">
          <stop stopColor="#281611" />
          <stop offset=".48" stopColor="#503128" />
          <stop offset=".72" stopColor="#33251b" />
          <stop offset="1" stopColor="#0f2119" />
        </linearGradient>
        <pattern
          id={id + "-weave"}
          width="24"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="skewX(12)"
        >
          <path d="M0 1H24M0 6H24M1 1V6M13 6V11" stroke="#753614" strokeWidth="1.4" />
          <path d="M2 3H12M15 8H24" stroke="#fff0ad" />
        </pattern>
      </defs>
      <g fill="#303c23">
        <path
          opacity=".39"
          d="M31 126Q236 119 449 125L387 129L414 131L305 130L254 134L165 131L91 133L116 129Z"
        />
        <path
          opacity=".24"
          d="M48 136L151 132L179 135L221 132L321 135L416 132L377 138L405 139L342 140L302 138L278 141L155 138L99 141Z M76 146L142 143L178 148Z M214 145L338 143L391 145L299 146L321 148L204 151L258 147Z"
        />
      </g>
      <g className={s.ripples}>
        <path
          stroke="#ba7625"
          strokeWidth="3"
          strokeDasharray="18 5 4 12 31 4"
          opacity=".65"
          d="M90 134H408M138 139H246M326 140H382M207 145H316"
        />
        <path
          stroke="#fff4aa"
          strokeWidth="2"
          d="M17 125H94M44 130H158M175 130H190M381 130H460M315 134H342M223 139H304M91 143H139M270 144H362M141 152H245"
        />
      </g>
      <g className={s.boat}>
        {/* Raised vent and the long woven palm-leaf cabin. */}
        <path
          d="M171 32Q181 14 212 14L315 13Q348 14 371 30Z"
          fill="#432317"
          stroke="#75351c"
          strokeWidth="2"
        />
        <path
          d="M188 19Q204 7 224 9L322 10Q350 11 372 24L251 22Q219 12 188 19"
          fill={paint("reed")}
          stroke="#865122"
          strokeWidth="2"
        />
        <path d="M214 15L333 16M257 20L356 21" stroke="#fff1a0" strokeWidth="1.4" />
        <path d={cabin} fill={paint("reed")} stroke="#683616" strokeWidth="3" />
        <path d={cabin} fill={paint("weave")} opacity=".62" />
        <path
          d="M217 29Q245 30 252 63L253 101M299 26Q327 30 330 64V99M347 26Q378 30 385 65V99"
          stroke="#8d521c"
          strokeWidth="2"
        />
        <path d="M192 28L358 27Q406 30 421 63M235 50L408 51" stroke="#ffeb9b" strokeWidth="2.5" />
        {[271, 345, 397].map((x, i) => (
          <g key={x} transform={`translate(${x} 58) scale(${1 - i * 0.16} 1)`}>
            <path
              d="M-17 43V16C-17 -9 17 -9 17 16V43Z"
              fill={paint("teak")}
              stroke="#ffda73"
              strokeWidth="6"
            />
            <path d="M-17 43V16C-17 -9 17 -9 17 16V43" stroke="#743519" strokeWidth="3" />
            <path d="M0 2V43M-14 16H15M-14 35H15" stroke="#d29943" strokeWidth="2" />
            <path d="M-13 4L-10 31M13 5L10 23" stroke="#f4a941" strokeWidth="3" opacity=".52" />
          </g>
        ))}
        {/* Open veranda with jasmine swags and hanging lamps. */}
        <path
          d="M66 56Q72 28 116 36L221 43L229 101H187L184 59L148 68Q107 44 66 56Z"
          fill={paint("teak")}
        />
        <path
          d="M84 96V56L96 49H111L124 57V98M150 99V63L160 56H181L193 64V102"
          stroke="#602e18"
          strokeWidth="7"
        />
        <path
          d="M83 95V56L96 49H111L123 57V98M149 99V63L160 56H181L192 64V102"
          stroke="#eba238"
          strokeWidth="2"
        />
        <path d="M79 79L217 83V99L79 96Z" fill="#81401c" stroke="#dfa34b" strokeWidth="3" />
        <path
          d="M82 88L222 92"
          stroke="#ffdc76"
          strokeWidth="12"
          strokeLinecap="butt"
          strokeDasharray="2 8"
        />
        <path
          d="M77 78Q58 73 55 59Q71 64 77 78Q66 55 71 52Q81 58 78 78Q85 61 97 63Q91 74 78 78Q68 80 60 86Q62 75 77 78"
          fill="#45501c"
        />
        <path d="M78 78L60 64M78 78L73 58M78 78L91 67" stroke="#cbb84c" />
        <path d="M69 78H84L82 96H72Z" fill="#984423" stroke="#e9b352" strokeWidth="2" />
        <path d={canopy} fill={paint("reed")} stroke="#663119" strokeWidth="3" />
        <path d={canopy} fill={paint("weave")} opacity=".56" />
        <path d="M65 56Q98 19 157 58L213 59Q220 60 220 70V98" stroke="#f5bf54" strokeWidth="3" />
        <path d="M79 52Q106 72 133 51Q168 79 199 58" stroke="#e69b22" strokeWidth="4" />
        <path
          d="M79 52Q106 72 133 51Q168 79 199 58"
          stroke="#fff8cb"
          strokeWidth="5"
          strokeDasharray="0 5"
        />
        {[106, 167].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i ? 67 : 61})`}>
            <path d="M0 0V11" stroke="#9a5f14" strokeWidth="2" />
            <path d="M-8 10H8Q6 16 0 16Q-6 16 -8 10Z" fill="#eca735" stroke="#733b10" />
            <path d="M-6 10Q-10 7 -6 3Q-3 8 -6 10M6 10Q1 9 6 3Q9 7 6 10" fill="#fffecc" />
          </g>
        ))}
        {/* Curved jackwood hull with a gold scroll at the prow. */}
        <path
          d="M24 67Q46 76 71 91L57 95Q117 106 301 99L426 97Q434 80 455 78Q448 87 447 99Q442 117 407 123Q248 129 81 123Q48 121 37 97Q35 74 24 67Z"
          fill={paint("teak")}
          stroke="#402717"
          strokeWidth="3"
        />
        <path
          d="M24 67Q50 76 69 89Q56 85 60 93Q123 106 299 99L426 97Q435 81 455 78"
          stroke="#eebf58"
          strokeWidth="4"
        />
        <path
          d="M39 77Q39 97 57 96Q42 87 49 85Q58 86 53 89M443 85Q441 97 431 97M53 103Q150 117 431 104M72 117Q190 125 400 115"
          stroke="#c28c43"
          strokeWidth="2"
        />
        {[142, 218, 299, 365, 417].map((x) => (
          <g
            key={x}
            transform={`translate(${x} ${x > 350 ? 107 : 111})`}
            stroke="#f9d679"
            strokeWidth="2.5"
          >
            <path d="M0 -12V-6" />
            <ellipse rx="5" ry="7" fill="#261b18" />
          </g>
        ))}
      </g>
    </svg>
  );
}

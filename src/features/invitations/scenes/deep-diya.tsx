import { useId } from "react";
import s from "./deep-diya.module.css";

export function DeepDiya() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;

  return (
    <svg className={s.diya} viewBox="0 0 228 114" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id + "-shadow"}>
          <stop stopColor="#23021b" stopOpacity=".85" />
          <stop offset="1" stopColor="#23021b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-aura"}>
          <stop stopColor="#fff685" stopOpacity=".96" />
          <stop offset=".21" stopColor="#ff9e18" stopOpacity=".7" />
          <stop offset=".48" stopColor="#ff6600" stopOpacity=".28" />
          <stop offset="1" stopColor="#ff5300" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-metal"}>
          <stop stopColor="#9e3809" />
          <stop offset=".18" stopColor="#f99225" />
          <stop offset=".42" stopColor="#ffe994" />
          <stop offset=".56" stopColor="#ffb636" />
          <stop offset=".81" stopColor="#ffef9b" />
          <stop offset="1" stopColor="#ce5914" />
        </linearGradient>
        <radialGradient id={id + "-bowl"} cx=".48" cy=".08" r=".83">
          <stop stopColor="#e86715" />
          <stop offset=".47" stopColor="#9a3204" />
          <stop offset=".8" stopColor="#5a0c00" />
          <stop offset="1" stopColor="#35000b" />
        </radialGradient>
        <radialGradient id={id + "-oil"} cx=".51" cy=".76" r=".57">
          <stop stopColor="#fffdac" />
          <stop offset=".32" stopColor="#ffab19" />
          <stop offset="1" stopColor="#b13104" />
        </radialGradient>
        <linearGradient id={id + "-fire"} x2="0" y2="1">
          <stop stopColor="#ff9e25" />
          <stop offset=".66" stopColor="#fff786" />
          <stop offset="1" stopColor="#ff8715" />
        </linearGradient>
        <path
          id={id + "-lotus"}
          d="M0 2Q-4-2 0-7Q4-2 0 2M-1 2Q-6 2-7-3Q-3-3-1 2M1 2Q6 2 7-3Q3-3 1 2M-1 4L0 3L1 4L0 5Z"
        />
      </defs>

      <ellipse cx="114" cy="79" rx="112" ry="18" fill={paint("shadow")} />
      <ellipse cx="114" cy="86" rx="63" ry="30" fill={paint("aura")} opacity=".48" />
      <g className={s.rings} fill="none" stroke={paint("metal")} strokeLinecap="round">
        <path d="M68 72C37 74 32 80 74 83M155 72C187 74 197 78 165 82" />
        <path
          d="M31 74C-5 79 26 87 72 87M190 74Q226 81 157 86M172 90Q195 89 210 84"
          opacity=".58"
        />
      </g>
      <g className={s.reflection}>
        <path
          fill="#f68c1a"
          d="M74 78Q106 75 151 79L114 81ZM93 85L133 82L141 85L117 87ZM72 89L117 88L124 90ZM106 93L135 92L128 95ZM88 100L117 97L130 100ZM102 109L123 107L125 109Z"
        />
        <path
          fill="#fff898"
          d="M107 79L126 78L131 79L113 81ZM96 84L116 83L127 85L108 86ZM110 90L121 88L129 89L117 91ZM103 94L125 93L118 96ZM111 100L121 99L126 100ZM99 104L112 102L120 104Z"
        />
      </g>
      <g fill="#dd3754" stroke="#fd924e" strokeWidth=".65">
        <path d="M38 81Q43 73 52 77Q47 84 38 81ZM164 89Q160 83 150 86Q156 91 164 89Z" />
        <path
          fill="#ef7616"
          d="M49 91Q57 86 64 91Q56 95 49 91ZM176 73Q178 67 186 71Q184 75 176 73Z"
        />
      </g>

      <circle cx="114" cy="34" r="53" fill={paint("aura")} />
      <path d="M65 47Q70 77 114 77Q158 77 163 47Z" fill={paint("bowl")} />
      <path
        d="M69 54Q114 69 159 54"
        fill="none"
        stroke="#ffac2c"
        strokeLinecap="round"
        strokeDasharray=".45 4"
        strokeWidth="1.65"
      />
      <g fill="#ffc458">
        <use href={"#" + id + "-lotus"} transform="translate(114 68)" />
        <use href={"#" + id + "-lotus"} transform="translate(95 66) rotate(9) scale(.93)" />
        <use href={"#" + id + "-lotus"} transform="translate(133 66) rotate(-9) scale(.93)" />
        <use href={"#" + id + "-lotus"} transform="translate(80 61) rotate(22) scale(.58 .8)" />
        <use href={"#" + id + "-lotus"} transform="translate(148 61) rotate(-22) scale(.58 .8)" />
        <circle cx="104" cy="67" r="1.2" />
        <circle cx="124" cy="67" r="1.2" />
      </g>
      <ellipse cx="114" cy="47" rx="49" ry="9" fill={paint("metal")} />
      <ellipse cx="114" cy="47" rx="45" ry="7.1" fill={paint("oil")} />
      <ellipse cx="114" cy="43" rx="24" ry="19" fill={paint("aura")} />
      <g className={s.flame}>
        <path fill={paint("fire")} d="M114 46C100 43 108 23 118 7C115 19 132 39 114 46Z" />
        <path fill="#fffdeb" d="M114 45C105 41 114 30 115 21C115 28 125 43 114 45Z" />
      </g>
      <path d="M112 49Q112 41 116 39L115 49Z" fill="#5c2008" />
    </svg>
  );
}

import { useId } from "react";
import s from "./plumage.module.css";

// Outer feathers sit behind the central plume as the tail opens.
const court = [-72, 72, -48, 48, -24, 24, 0];
const sprig = [-32, 32, 0];

export function Plumage({ full = false }: { full?: boolean }) {
  const id = useId();
  const gold = `url(#${id}-gold)`;
  return (
    <svg className={s.plumage} viewBox="0 0 240 106" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-gold"} x1="0" y1="0" x2="1" y2=".35">
          <stop stopColor="#98602c" />
          <stop offset=".28" stopColor="#e4b665" />
          <stop offset=".52" stopColor="#fff3bf" />
          <stop offset=".78" stopColor="#d9a65b" />
          <stop offset="1" stopColor="#9a5725" />
        </linearGradient>
        <radialGradient id={id + "-eye"} cx=".38" cy=".3" r=".7">
          <stop stopColor="#89fff2" />
          <stop offset=".65" stopColor="#14c6c4" />
          <stop offset="1" stopColor="#006384" />
        </radialGradient>
        <g id={id + "-barbs"} fill="none" strokeLinecap="round">
          <path
            d="M0-5C10-20 4-25 14-36Q6-19 10-16Q12-36 19-41C12-32 19-27 13-17Q22-30 18-45C9-64 30-72 4-89Q24-78 15-55Q9-38 0-36Z"
            fill="currentColor"
          />
          <path
            d="M1-19C7-31 12-32 14-46M2-28Q13-40 15-54M2-35C26-53 5-69 15-79M8-38C25-58 13-66 21-78M9-47Q22-82 1-90"
            stroke="#73c3a1"
            strokeWidth=".85"
          />
          <path
            d="M1-11Q2-26 10-34M4-29Q16-38 17-60M8-45C25-66 11-71 17-83M11-79Q7-89 0-92"
            stroke="#dfbc6a"
            strokeWidth="1.1"
          />
        </g>
        <g id={id + "-feather"}>
          <use href={`#${id}-barbs`} />
          <use href={`#${id}-barbs`} transform="scale(-1 1)" />
          <path d="M-1.6 0Q-2-28 0-59Q2-28 1.6 0Z" fill={gold} />
          <path d="M0-87C20-76 20-50 0-45C-20-50-20-76 0-87Z" fill={gold} stroke="#285743" />
          <path d="M0-83C15-73 17-55 0-52C-17-55-15-73 0-83Z" fill="#9e5e1d" />
          <path d="M0-79C14-72 15-56 0-55C-15-56-14-72 0-79Z" fill={`url(#${id}-eye)`} />
          <path d="M0-59C-9-55-12-71 0-73C12-71 9-55 0-59Z" fill="#183ca0" />
          <path d="M0-60C-7-57-8-68 0-69C8-68 7-57 0-60Z" fill="#10183e" />
          <path d="M-11-67Q-9-75-2-78" fill="none" stroke="#bcfff4" strokeWidth="1.4" />
        </g>
        <path
          id={id + "-scroll"}
          d="M2-5Q8-24 24-22Q24-14 16-13Q24-19 28-15C35-9 43-11 49-12Q33 1 2-5Z"
        />
      </defs>
      {(full ? court : sprig).map((angle) => (
        <g
          key={angle}
          data-quill={angle}
          className={s.quill}
          style={{ transform: `rotate(${angle}deg)` }}
          color={Math.abs(angle) === 48 ? "#2b887a" : "#226447"}
        >
          <use
            href={`#${id}-feather`}
            transform={`translate(120 94) scale(1 ${1 + Math.abs(angle) / 360})`}
          />
        </g>
      ))}
      <g transform="translate(120 94)" fill={gold} stroke="#845323" strokeWidth=".75">
        <use href={`#${id}-scroll`} />
        <use href={`#${id}-scroll`} transform="scale(-1 1)" />
        <path d="M0-27C-3-22-15-11-12-3Q-10 7 0 10Q10 7 12-3C15-11 3-22 0-27Z" />
        <path d="M0-20C-3-14-15-5 0 5C15-5 3-14 0-20Z" fill={`url(#${id}-eye)`} />
        <path d="M0-16L5-5L0 2L-5-5Z" fill="#1b468c" stroke="none" />
        <path
          className={s.spark}
          d="M-4-17Q-3-9 5-8Q-3-7-4 1Q-5-7-13-8Q-5-9-4-17Z"
          fill="#fffde0"
          stroke="none"
        />
      </g>
    </svg>
  );
}

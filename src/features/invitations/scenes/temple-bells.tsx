import { useId } from "react";
import s from "./temple-bells.module.css";

export function TempleBells() {
  const id = useId();
  const brass = "url(#" + id + "-brass)";
  const gold = "url(#" + id + "-gold)";
  const pearl = "url(#" + id + "-pearl)";
  const flower = "#" + id + "-jasmine";
  const strand = "#" + id + "-strand";
  const finial = "#" + id + "-lotus";
  const bell = "#" + id + "-bell";
  return (
    <svg
      viewBox="0 0 512 128"
      className={s.border}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id + "-brass"}>
          <stop stopColor="#6d2e0b" />
          <stop offset=".11" stopColor="#ce7721" />
          <stop offset=".21" stopColor="#ffce60" />
          <stop offset=".31" stopColor="#fff5ba" />
          <stop offset=".42" stopColor="#edac3d" />
          <stop offset=".61" stopColor="#a44d0d" />
          <stop offset=".77" stopColor="#da8425" />
          <stop offset=".9" stopColor="#ffe690" />
          <stop offset="1" stopColor="#7b300a" />
        </linearGradient>
        <radialGradient id={id + "-gold"} cx="34%" cy="23%" r="76%">
          <stop stopColor="#fff5c5" />
          <stop offset=".45" stopColor="#ffc251" />
          <stop offset=".83" stopColor="#b75810" />
          <stop offset="1" stopColor="#702805" />
        </radialGradient>
        <radialGradient id={id + "-pearl"} cx="40%" cy="37%" r="64%">
          <stop stopColor="#fffef0" />
          <stop offset=".6" stopColor="#fff3c8" />
          <stop offset="1" stopColor="#ca8a47" />
        </radialGradient>
        <g id={id + "-jasmine"}>
          <path
            d="M0-3C-6-11-9-2-4 0Q-11 6-2 5Q1 12 3 4Q12 4 5-1Q9-9 2-5Q0-10 0-3"
            fill={pearl}
            stroke="#b97929"
            strokeWidth=".5"
          />
          <path d="M0 0L-3-3M0 0L4-4M0 0L2 5M0 0L-5 3M0 0L6 1" stroke="#dfac52" strokeWidth=".7" />
          <circle r="1.7" fill="#eda330" />
        </g>
        <g id={id + "-cluster"}>
          <use href={flower} x="6" y="-2" />
          <use href={flower} x="16" y="1" />
          <use href={flower} x="26" y="-1" />
          <use href={flower} x="36" y="-2" />
        </g>
        <g id={id + "-lotus"}>
          <path
            d="M0 5Q-20 4-22-9Q-10-10 0 1Q10-10 22-9Q20 4 0 5"
            fill="#52713d"
            stroke="#dfac43"
            strokeWidth="1"
          />
          <path d="M0 7Q-14 9-17-5Q-5-6 0 1Q5-6 17-5Q14 9 0 7" fill={brass} stroke="#ffd476" />
          <path d="M0 9Q-13 6 0-13Q13 6 0 9" fill={gold} stroke="#ffe79e" />
          <path d="M0 4Q-6 2 0-7Q6 2 0 4" fill="#ac1f1b" stroke="#8b320b" />
          <circle cy="-2" cx="-1.1" r="1" fill="#ffb68a" />
          <circle cy="10" r="3.1" fill={pearl} />
        </g>
        <g id={id + "-strand"}>
          <path d="M1 6Q30 41 56 12Q152 69 256 12" stroke="#b9742c" strokeWidth="2" />
          <path
            d="M1 6Q30 41 56 12Q152 69 256 12"
            stroke="#ffdd84"
            strokeWidth="3"
            strokeDasharray="0 6"
            strokeLinecap="round"
          />
          <path d="M0 5Q27 29 56 11Q151 32 256 10" stroke="#dda345" strokeWidth="1.5" />
          <path d="M0 6Q27 30 56 12Q151 33 256 11" stroke="#ffda80" strokeWidth="1" />
          <path d="M1 8Q31 38 56 13Q153 51 256 13" stroke="#a05516" strokeWidth="8" />
          <use href={"#" + id + "-cluster"} transform="translate(7 15) rotate(5)" />
          <use href={"#" + id + "-cluster"} transform="translate(56 14) rotate(16)" />
          <use href={"#" + id + "-cluster"} transform="translate(96 25) rotate(8)" />
          <use href={"#" + id + "-cluster"} transform="translate(136 31)" />
          <use href={"#" + id + "-cluster"} transform="translate(176 31) rotate(-9)" />
          <use href={"#" + id + "-cluster"} transform="translate(216 25) rotate(-17)" />
          <circle cx="99" cy="26" r="5.4" fill={gold} />
          <circle cx="216" cy="26" r="5.4" fill={gold} />
        </g>
        <g id={id + "-bell"}>
          <path d="M0 3V49" stroke="#aa5c18" strokeWidth="5" />
          <path d="M0 3V49" stroke="#ffdb77" strokeWidth="2" />
          <g fill={gold}>
            <circle cy="10" r="4" />
            <circle cy="19" r="5" />
            <circle cy="28" r="4" />
          </g>
          <ellipse cy="39" rx="7" ry="8" stroke={brass} strokeWidth="4" />
          <path d="M0 42Q4 51 10 51L12 56H-12L-10 51Q-4 51 0 42Z" fill={brass} stroke="#faca67" />
          <path
            d="M-32 91C-15 82-26 54 0 54S15 82 32 91L35 96Q0 107-35 96Z"
            fill={brass}
            stroke="#eeba52"
            strokeWidth="1.3"
          />
          <path
            d="M-18 67Q0 63 18 67M-23 81Q0 86 23 81M-29 88Q0 94 29 88"
            stroke="#99400c"
            strokeWidth="2"
          />
          <path
            d="M-18 68Q0 64 18 68M-23 82Q0 87 23 82M-30 89Q0 95 30 89"
            stroke="#ffeb91"
            strokeWidth="1.25"
          />
          <path
            d="M-19 72Q-12 74-10 80Q-6 73 0 70Q7 73 10 80Q13 73 19 72"
            stroke="#a24a14"
            strokeWidth="1.8"
          />
          <path
            d="M-20 73Q-12 75-10 81Q-6 74 0 71Q7 74 10 81Q13 74 20 73"
            stroke="#ffec8b"
            strokeWidth="1.2"
          />
          <circle cy="78" r="2.2" fill="#812b15" />
          <rect x="-12" y="54" width="24" height="4.5" rx="2.25" fill={brass} stroke="#ffd887" />
          <path
            d="M-27 87Q0 93 27 87"
            stroke="#ffdf72"
            strokeWidth="2.4"
            strokeDasharray=".1 4"
            strokeLinecap="round"
          />
          <ellipse cy="98" rx="36.5" ry="6" fill={brass} stroke="#ffd072" strokeWidth="1.2" />
          <ellipse cy="99" rx="33" ry="4" fill="#542109" />
          <rect x="-3" y="96" width="6" height="12" fill={brass} />
          <circle cy="105" r="7" fill={gold} stroke="#f2b24b" />
        </g>
      </defs>
      <use href={strand} />
      <use href={strand} transform="translate(512 0) scale(-1 1)" />
      <g data-chime="">
        <g className={s.left}>
          <use href={bell} x="56" y="12" />
        </g>
      </g>
      <g data-chime="">
        <g className={s.right}>
          <use href={bell} x="456" y="12" />
        </g>
      </g>
      <use href={finial} x="56" y="14" />
      <use href={finial} x="256" y="14" />
      <use href={finial} x="456" y="14" />
    </svg>
  );
}

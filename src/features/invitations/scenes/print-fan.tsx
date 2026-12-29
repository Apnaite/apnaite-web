import { useId } from "react";
import s from "./print-fan.module.css";

export function PrintFan() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const paper = "M-17-116 -42-285Q-36-303-19-302Q0-318 19-302Q36-303 42-285L17-116Q0-132-17-116Z";
  return (
    <svg className={s.fan} viewBox="0 0 660 344" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-gold"} x1="0" y1="0" x2="1" y2=".3">
          <stop stopColor="#8e4718" />
          <stop offset=".27" stopColor="#ffc95d" />
          <stop offset=".48" stopColor="#fff3ae" />
          <stop offset=".76" stopColor="#d68b22" />
          <stop offset="1" stopColor="#944211" />
        </linearGradient>
        <linearGradient id={id + "-fold"}>
          <stop stopColor="#641526" stopOpacity=".34" />
          <stop offset=".45" stopColor="#642209" stopOpacity="0" />
          <stop offset=".5" stopColor="#ffd86e" stopOpacity=".03" />
          <stop offset=".51" stopColor="#fffadd" stopOpacity=".27" />
          <stop offset=".83" stopColor="#fff8bd" stopOpacity="0" />
          <stop offset="1" stopColor="#a01513" stopOpacity=".16" />
        </linearGradient>
        <g id={id + "-leaf"} fill="#175e38">
          <path d="M0 0Q-8-8-12-27Q5-22 0 0" />
          <path d="M-1-2-9-22" fill="none" stroke="#fcde6f" />
        </g>
        <g id={id + "-blade"} transform="translate(330 317)" strokeLinejoin="round">
          <path d="M-6 0 -10-128H10L6 0Z" fill={paint("gold")} stroke="#873508" strokeWidth="2" />
          <path d="M0-39Q-8-61 0-91Q8-61 0-39" fill="#b4421b" />
          <path d={paper} fill="currentColor" stroke="#981333" strokeWidth="2" />
          <path
            d="M-42-285Q-36-303-19-302Q0-318 19-302Q36-303 42-285L37-254Q0-289-37-254Z"
            fill="#bd1041"
          />
          <path
            d="M-37-277Q-30-297-16-295Q0-308 16-295Q30-297 37-277M-37-259Q0-293 37-259"
            fill="none"
            stroke="#ffcf53"
            strokeWidth="2"
          />
          <path
            d="M0-276Q-10-284 0-299Q10-284 0-276M-8-276Q-21-278-24-289Q-12-289-8-276M8-276Q21-278 24-289Q12-289 8-276"
            fill="#ffda78"
          />
          <path
            d="M-2-148Q14-171 0-187Q-8-201 0-227"
            fill="none"
            stroke="#1e6638"
            strokeWidth="3"
          />
          <use href={"#" + id + "-leaf"} transform="translate(0 -189) rotate(-14) scale(1.3)" />
          <use
            href={"#" + id + "-leaf"}
            transform="translate(-3 -199) scale(-1.25 1.25) rotate(-15)"
          />
          <use href={"#" + id + "-leaf"} transform="translate(4 -161) scale(-1 1) rotate(-18)" />
          <use href={"#" + id + "-leaf"} transform="translate(4 -163) rotate(-25)" />
          <g stroke="#ffe685" strokeWidth="1.7" fill="#dc104e">
            <path d="M0-220Q-25-216-32-241Q-14-238 0-220M0-220Q25-216 32-241Q14-238 0-220" />
            <path d="M0-220Q-25-223-23-255Q-2-245 0-220M0-220Q25-223 23-255Q2-245 0-220" />
            <path d="M0-220Q-24-238 0-265Q24-238 0-220" fill="#b90447" />
          </g>
          <path d="M0-226Q-9-239 0-251Q9-239 0-226" fill="#ff971a" />
          <path d="M-21-148Q0-167 21-148L17-116Q0-132-17-116Z" fill="#b80846" />
          <path
            d="M-21-145Q0-161 21-145M-18-124Q0-139 18-124"
            fill="none"
            stroke="#ffe089"
            strokeWidth="2"
          />
          <path d="M-7-142 0-151 7-142 0-133Z" fill="#ffca39" />
          <path d={paper} fill={paint("fold")} />
        </g>
      </defs>
      {Array.from({ length: 11 }, (_, i) => {
        const angle = (i - 5) * 16.2;
        return (
          <g
            key={i}
            className={s.blade}
            data-blade={angle}
            style={{ transform: `rotate(${angle}deg)` }}
            color={i % 2 ? "#ffdf79" : "#ffae22"}
          >
            <use href={"#" + id + "-blade"} />
          </g>
        );
      })}
      <g transform="translate(330 317)">
        <circle r="24" fill={paint("gold")} stroke="#7e3616" strokeWidth="2.5" />
        <circle r="17" fill="#b0123b" stroke="#fff5a8" strokeWidth="2" />
        <circle r="13" fill="none" stroke="#ffda68" strokeDasharray="2 4.8" strokeWidth="3.5" />
        <circle r="8" fill={paint("gold")} />
      </g>
    </svg>
  );
}

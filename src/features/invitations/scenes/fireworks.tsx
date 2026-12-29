import { useId } from "react";
import s from "./fireworks.module.css";

// Each shell has two layers. Keeping the fading sparks separate lets the
// tips drift down after the trails disappear, without animating every ray.
function shell(count: number, gravity: number) {
  let trails = "",
    sparks = "",
    stars = "";
  for (let i = 0; i < count; i++) {
    const angle = ((i + Math.sin(i * 7) * 0.27) * 2 * Math.PI) / count;
    const reach = 68 + 15 * Math.cos(i * 2.8);
    const x = reach * Math.sin(angle);
    const y = -reach * Math.cos(angle);
    const drop = gravity * (reach / 80) ** 2;
    const point = (t: number) => (x * t).toFixed(1) + " " + (y * t + drop * t * t).toFixed(1);
    trails +=
      "M" +
      point(0.12) +
      "Q" +
      (x * 0.52).toFixed(1) +
      " " +
      (y * 0.52 + drop * 0.12 * 0.92).toFixed(1) +
      " " +
      point(0.92);
    sparks += "M" + point(0.8) + "L" + point(0.82) + "M" + point(0.96) + "L" + point(1);
    if (i % 4 === 0) stars += "M" + point(1) + "m0-5 1 4 3 1-3 1-1 4-1-4-3-1 3-1Z";
  }
  return { trails, sparks, stars };
}
const shells = [shell(33, 14), shell(24, 32)];

export function Fireworks() {
  const id = useId();
  return (
    <div aria-hidden="true" className={s.sky}>
      <svg width="0" height="0">
        <defs>
          <radialGradient id={id + "-flash"}>
            <stop stopColor="#fffbe0" />
            <stop offset=".12" stopColor="#fff2aa" stopOpacity=".67" />
            <stop offset=".44" stopColor="#f6ac4c" stopOpacity=".18" />
            <stop offset="1" stopColor="#e79438" stopOpacity="0" />
          </radialGradient>
          <g id={id + "-rocket"}>
            <path
              d="M0 0Q1 16 6 53"
              stroke="#ffda90"
              strokeWidth="1.4"
              strokeDasharray="11 3 4 3 2 4 1 5 1 8 1 11"
              strokeLinecap="round"
              fill="none"
            />
            <circle r="11" fill={"url(#" + id + "-flash)"} />
            <circle r="2" fill="#fffce4" />
          </g>
          {shells.map(({ trails, sparks, stars }, i) => (
            <g key={i}>
              <g id={id + "-rays" + i}>
                <circle r="47" fill={"url(#" + id + "-flash)"} />
                <path
                  d={trails}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  strokeDasharray="9 2 5 2 1 3 1 4"
                />
              </g>
              <g id={id + "-tips" + i}>
                <path d={sparks} stroke="#ffe7a0" strokeWidth="2" strokeLinecap="round" />
                <path d={stars} fill="#fffde0" />
              </g>
            </g>
          ))}
        </defs>
      </svg>
      {[s.left, s.right, s.saluteLeft, s.saluteRight].map((name, i) => (
        <div key={name} className={name}>
          <svg className={s.launch} viewBox="-100 -100 200 200">
            <use href={"#" + id + "-rocket"} />
          </svg>
          <svg className={s.rays} viewBox="-100 -100 200 200">
            <use href={"#" + id + "-rays" + (i % 2)} />
          </svg>
          <svg className={s.tips} viewBox="-100 -100 200 200">
            <use href={"#" + id + "-tips" + (i % 2)} />
          </svg>
        </div>
      ))}
    </div>
  );
}

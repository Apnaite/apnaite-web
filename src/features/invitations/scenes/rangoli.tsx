import { useId } from "react";
import s from "./rangoli.module.css";

export function Rangoli({ full = false }: { full?: boolean }) {
  const id = useId();
  // Offset alternate rings half a petal so the pointed tips interlock.
  const repeat = (name: string, count: number, start = 0) =>
    Array.from({ length: count }, (_, i) => (
      <use key={i} href={`#${id}-${name}`} transform={`rotate(${start + (i * 360) / count})`} />
    ));
  return (
    <svg
      className={s.rangoli}
      viewBox={full ? "-175 -175 350 350" : "-152 -152 304 304"}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <g id={id + "-saffron"}>
          <path fill="#e8850b" d="M0-33Q-20-51 0-71Q20-51 0-33" />
          <path fill="#ffcc23" d="M0-36Q-15-48 0-65Q15-48 0-36" />
          <path fill="#fff095" d="M0-40Q-8-45 0-54Q8-45 0-40" />
        </g>
        <g id={id + "-rose"}>
          <path fill="#d62669" d="M0-61C-15-72-26-90 0-110C26-90 15-72 0-61" />
          <path fill="#f65e8d" d="M0-63Q-26-82 0-105Q26-82 0-63" />
          <path fill="#ffa1a6" d="M0-67Q-17-79 0-95Q17-79 0-67" />
          <circle cy="-76" r="3.2" fill="#fff1b0" />
        </g>
        <g id={id + "-turquoise"}>
          <path fill="#006477" d="M0-96C-24-110-28-130 0-146C28-130 24-110 0-96" />
          <path fill="#05899a" d="M0-98Q-33-119 0-140Q33-119 0-98" />
          <path fill="#14b0af" d="M0-100Q-24-115 0-131Q24-115 0-100" />
          <path
            stroke="#ffed9d"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            d="M0-105Q-9-111 0-120Q9-111 0-105"
          />
          <path
            stroke="#c48829"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            d="M-16-132Q-34-115 0-93Q34-115 16-132"
          />
          <circle cy="-84" r="4.6" fill="#cf8125" />
          <circle cy="-84" r="2" fill="#fff4aa" />
        </g>
        {full && (
          <>
            <g id={id + "-diya"}>
              <path fill="#b33711" d="M-18-139Q0-145 18-139Q13-122 0-121Q-13-122-18-139" />
              <path
                d="M-16-138Q0-133 16-138M-12-132Q0-123 12-132"
                stroke="#ffcb48"
                strokeWidth="2"
                fill="none"
              />
              <path fill="#f17e06" d="M0-138C-15-149 1-154 0-173C2-159 16-144 0-138" />
              <path fill="#ffe860" d="M0-139Q-9-143 1-160Q9-145 0-139" />
              <path fill="#fffee3" d="M0-139Q-5-143 0-150Q5-143 0-139" />
            </g>
            <g id={id + "-vine"} fill="#c62c53">
              <path
                fill="none"
                stroke="#bd7016"
                strokeWidth="3.3"
                d="M0-115C-2-138-27-132-19-144C-15-149-8-144-12-139M0-115C2-138 27-132 19-144C15-149 8-144 12-139"
              />
              <path d="M0-131Q-14-145 0-160Q14-145 0-131" />
              <path fill="#ffb638" d="M0-136Q-7-143 0-152Q7-143 0-136" />
              <circle cy="-169" r="3.5" />
            </g>
          </>
        )}
      </defs>
      <g data-orbit="0">
        <circle r="31" fill="#bd164b" stroke="#e89a0b" strokeWidth="2.5" />
        <circle
          r="24"
          stroke="#fff1c0"
          strokeWidth="5"
          fill="none"
          strokeDasharray="0.1 9.325"
          strokeLinecap="round"
        />
        <circle r="15" fill="#ffb71c" />
        <circle r="9" fill="#bb2141" />
        <circle r="4" fill="#fff6be" />
        {repeat("saffron", 12)}
      </g>
      <g data-orbit="1">{repeat("rose", 12, 15)}</g>
      <g data-orbit="2">{repeat("turquoise", 12)}</g>
      {full && (
        <g data-orbit="3">
          {repeat("diya", 6, 15)}
          {repeat("vine", 6, -15)}
          <circle
            r="155"
            fill="none"
            stroke="#de4070"
            strokeWidth="6"
            strokeDasharray="0.1 81.058"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

import s from "./ram-mandir.module.css";

export function RamMandir() {
  return (
    <div className={s.journey} aria-hidden>
      <div className={s.sanctum}>
        <div className={s.shrine}>
          <div className={s.murti} />
        </div>
      </div>
      <div className={s.exterior}>
        <div className={s.doors}>
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

export function SarayuLamp() {
  return (
    <svg
      className={s.lamp}
      aria-hidden="true"
      viewBox="-100 -58 200 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    >
      <g data-rays="">
        {Array.from({ length: 36 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 10} 0 -12)`}
            d={i % 2 ? "M0 -44v5" : "M0 -51v12"}
          />
        ))}
        <circle cy="-12" r="23" strokeDasharray="1 4" />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M29 5q15 -9 25 0t15 -1q4 -7 -2 -7c-5 0 -4 6 -1 6M54 5q12 12 24 2h19" />
          <path fill="currentColor" d="M45 2q8 -13 14 -10q-3 7 -14 10M77 7l5 -3 5 3 -5 3z" />
        </g>
      ))}
      <path className={s.flame} d="M0 -2C-15 -10 1 -25 2 -34C3 -23 15 -11 0 -2Z" fill="#ee951b" />
      <path
        fill="currentColor"
        d="M-27 0Q0 6 27 0Q20 20 0 20T-27 0ZM-5 20h10q0 6 8 7h-26q8 -1 8 -7Z"
      />
      <path d="M-20 5Q0 18 20 5" stroke="var(--wick)" />
    </svg>
  );
}

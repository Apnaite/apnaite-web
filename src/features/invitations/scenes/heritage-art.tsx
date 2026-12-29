import type { CSSProperties } from "react";
import type { HeritageDesign } from "./heritage";
import s from "./heritage.module.css";

function Rings() {
  return (
    <svg viewBox="0 0 170 106" fill="none" stroke="#fbda93">
      {[-1, 1].map((side) => (
        <g data-band={side} key={side}>
          <circle cx={85 + side * 23} cy="63" r="36" strokeWidth="6" stroke="#ab692e" />
          <circle cx={85 + side * 23} cy="62" r="36" strokeWidth="3.8" />
          <path
            d={side === 1 ? "M77 49Q92 16 129 35" : "M31 49Q46 16 83 35"}
            stroke="#fffbdb"
            strokeWidth="1.85"
          />
        </g>
      ))}
      <g data-gem="">
        <path d="M44 12 50 3H73L80 12 62 30Z" fill="#c0e8dc" />
        <path d="M44 12H80M50 3 62 30 73 3M54 12 62 3 70 12" stroke="white" fill="#fff8cf95" />
        <path d="M135 16Q135 33 149 33Q135 33 135 49Q135 33 120 33Q135 33 135 16" fill="white" />
      </g>
    </svg>
  );
}

function Rosette() {
  return (
    <svg viewBox="0 0 200 68" fill="none" stroke="currentColor">
      <path d="M5 34H64M136 34H195M28 30H59M141 30H172" strokeWidth="1.25" />
      <g data-medallion="">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 30 + " 100 34)"}>
            <path d="M100 30Q87 20 100 6Q113 20 100 30" fill={i % 2 ? "#c6c287" : "#df9986"} />
            <path d="M100 32V13M96 19 100 24 104 19" stroke="#fffbdb" />
            <circle cx="100" cy="3.5" r="1.7" fill="currentColor" />
          </g>
        ))}
        <circle cx="100" cy="34" r="9" fill="#fdf0c1" />
        <circle cx="100" cy="34" r="5" fill="#af674d" />
      </g>
    </svg>
  );
}

function Stem() {
  return (
    <svg viewBox="0 0 228 82" fill="none" stroke="currentColor" strokeWidth="1.35">
      {[-1, 1].map((side) => (
        <g key={side} transform={side === 1 ? "translate(228 0) scale(-1 1)" : undefined}>
          <g data-branch={side}>
            <path d="M112 60C83 73 56 22 9 39" />
            <path
              fill="#bc9248"
              d="M33 36Q13 36 7 20Q26 19 33 36M51 40Q36 52 17 46Q30 35 51 40M71 48Q39 41 42 18Q60 24 71 48M91 59Q65 68 48 53Q70 49 91 59M95 59Q76 45 76 28Q96 31 95 59"
            />
            <path d="M51 28 73 49M15 25 36 38M62 56 90 59M82 36 95 59" stroke="#ffe1a5" />
            <circle cx="38" cy="57" r="3" fill="currentColor" />
            <circle cx="69" cy="28" r="2" />
          </g>
        </g>
      ))}
      <g data-bud="">
        <path d="M114 60Q92 33 114 6Q136 33 114 60" fill="#dfb56a" />
        <path
          d="M114 60Q88 52 94 23Q114 32 114 60M114 60Q140 52 134 23Q114 32 114 60"
          fill="#a65d43"
        />
        <path d="M114 60V22" stroke="#fff1ca" />
        <circle cx="114" cy="70" r="4" fill="currentColor" />
      </g>
    </svg>
  );
}

function Compass() {
  return (
    <svg viewBox="0 0 180 52" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 30Q15 19 26 30T48 30T70 30M110 30Q121 19 132 30T154 30T176 30" />
      <g data-compass="">
        <circle cx="90" cy="27" r="20" strokeDasharray="1 3" />
        <path d="M90 3 95 22 111 27 95 32 90 50 85 32 69 27 85 22Z" fill="currentColor" />
        <path d="M90 27V6L86 22 72 27ZM90 27V47L94 32 108 27Z" fill="#ffebbd" stroke="none" />
      </g>
    </svg>
  );
}

export function Emblem({
  design,
  act,
  picture,
}: {
  design: HeritageDesign;
  act: string;
  picture: boolean;
}) {
  const last = act === "finale";
  return (
    <div className={s.ornament} aria-hidden data-emblem={design}>
      {design === "qatra" && (
        <>
          <div className={s.pool}>
            {[0, 1, 2].map((i) => (
              <i key={i} data-ripple="" />
            ))}
          </div>
          {last || act === "vows" || act === "welcome" ? (
            <Rings />
          ) : (
            <div className={s.lotus} data-lotus="" />
          )}
        </>
      )}
      {design === "rambagh" && (
        <>
          <Rosette />
          <div className={s.bar} data-bar="" />
          <div className={s.bar} data-bar="" />
        </>
      )}
      {design === "rosewater" &&
        (picture ? (
          <div className={s.flower} data-printing="" />
        ) : (
          <div className={s.seal} data-stamp="">
            <Stem />
          </div>
        ))}
      {design === "kashti" && <Compass />}
      {design === "bloom" && <Stem />}
    </div>
  );
}

export function HeritageStage({ design }: { design: HeritageDesign }) {
  if (design === "kashti") return null;
  return (
    <div className={s.stage} data-art={design}>
      <div className={s.scene} />
      {design === "qatra" && (
        <>
          <div className={s.waves} />
          <div className={s.reflection} />
        </>
      )}
      {design === "rambagh" && (
        <div className={s.chains}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} />
          ))}
        </div>
      )}
      {design === "rosewater" && <div className={s.spray} />}
      {design === "bloom" && (
        <>
          <div className={s.salon} />
          <div className={s.light} />
        </>
      )}
      <div className={s.dust}>
        {Array.from({ length: design === "rambagh" ? 9 : 16 }, (_, i) => (
          <i
            key={i}
            style={
              {
                left: (i % 2 === 0 ? (i * 17) % 23 : 96 - ((i * 13) % 19)) + "%",
                animationDelay: -i * 1.81 + "s",
                animationDuration: 7 + ((i * 5) % 9) + "s",
                "--arc": (i % 2 ? 1 : -1) * (4 + (i % 5)) + "vw",
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

import { DeepDiya } from "./deep-diya";
import { Kayal } from "./kayal";
import type { FourthPlace } from "./content";
import s from "./landscapes.module.css";

function Kite() {
  return (
    <svg viewBox="0 0 120 245" fill="none">
      <path d="M60 75C-36 141 95 179 32 246" stroke="#954934" strokeWidth="1.1" />
      <path d="M60 95 40 117 56 116 72 123Z" fill="#cc4c37" />
      <path d="M60 96 12 47 60 3 108 47Z" fill="#c9492c" />
      <path d="M60 96 12 47 60 3M108 47 60 96 60 48Z" fill="#ed9c31" />
      <path d="M12 47Q60 4 108 47Q60 24 12 47" fill="#335b5d" />
      <path d="M60 96 12 47 60 3 108 47ZM60 3V96" stroke="#933d25" />
      <circle cx="60" cy="50" r="11" fill="#f7d681" />
      <path d="M60 39 65 50 60 61 55 50Z" fill="#264844" />
    </svg>
  );
}

function TeaSprig() {
  return (
    <svg viewBox="0 0 180 205" fill="none">
      <path d="M7 204Q80 143 90 45" stroke="#6f7742" strokeWidth="3" />
      {[
        "translate(88 69) rotate(8)",
        "translate(83 91) rotate(-46) scale(1.25)",
        "translate(74 116) rotate(55) scale(1.46)",
        "translate(60 139) rotate(-29) scale(1.28)",
        "translate(38 171) rotate(66) scale(1.62)",
      ].map((t, i) => (
        <g key={t} transform={t}>
          <path
            d="M0 0Q-27 -18 -1 -66Q23 -17 0 0"
            fill={["#b4bb61", "#79913b", "#648240", "#406138", "#264d35"][i]}
          />
          <path d="M0 0 Q-4 -32 -1 -66 Q23 -17 0 0" fill="#112f28" opacity=".23" />
          <path
            d="M0 0Q-4 -32 -1 -66M-1 -10 -10 -22 M-1 -10 9 -22M-1 -22 -12 -34 M-1 -22 9 -34M-2 -33 -9 -43M-2 -33 6 -43M-2 -44 4 -51M-2 -44 -7 -53"
            stroke="#dfd891"
            strokeWidth=".62"
          />
        </g>
      ))}
      {[0, 72, 144, 216, 288].map((d) => (
        <ellipse
          key={d}
          transform={"rotate(" + d + " 72 131)"}
          cx="72"
          cy="116"
          rx="10.4"
          ry="16"
          fill="#fffdee"
          stroke="#d6c69e"
        />
      ))}
      <circle
        cx="72"
        cy="131"
        r="8.5"
        fill="#d79d26"
        stroke="#f5c75c"
        strokeDasharray="2 1"
        strokeWidth="5"
      />
    </svg>
  );
}

function Waves() {
  return (
    <svg viewBox="0 0 900 140" preserveAspectRatio="none" fill="none">
      <path
        d="M0 34Q75 10 150 36T300 36T450 36T600 36T750 36T900 36V140H0"
        fill="#52b4b6"
        opacity=".42"
      />
      <path
        d="M0 34Q75 10 150 36T300 36T450 36T600 36T750 36T900 36"
        stroke="#fff"
        strokeWidth="5"
        opacity=".7"
      />
      <path
        d="M0 54Q75 78 150 54T300 54T450 54T600 54T750 54T900 54V140H0"
        fill="#078a99"
        opacity=".38"
      />
      <path
        d="M0 54Q75 78 150 54T300 54T450 54T600 54T750 54T900 54"
        stroke="#f4fcf9"
        strokeWidth="2.5"
      />
      <path
        d="M0 72Q70 44 165 84T335 84T505 84T675 84T845 84L900 75V140H0"
        fill="#137e87"
        opacity=".42"
      />
      <path
        d="M0 86Q75 56 150 86T300 86T450 86T600 86T750 86T900 86"
        stroke="#b1ebe0"
        strokeDasharray="44 7 9 6"
      />
    </svg>
  );
}

export function Panorama({ place }: { place: FourthPlace }) {
  return (
    <div className={s.panorama} data-view={place}>
      <div className={s.view} />
      {place === "malabar" && <div className={s.arch} />}
      {place === "konkan" && <div className={s.sun} />}
      {place === "ganga" && (
        <div className={s.flames}>
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ animationDelay: -i * 1.4 + "s" }} />
          ))}
        </div>
      )}
      {place === "ganga" && (
        <>
          <div className={s.lights}>
            {Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 47) % 100) + "%",
                  top: ((i * 31) % 91) + "%",
                  animationDelay: -i * 0.79 + "s",
                }}
              />
            ))}
          </div>
          <div className={s.diya}>
            <DeepDiya />
          </div>
        </>
      )}
      {place === "postcard" && (
        <div className={s.kite}>
          <Kite />
        </div>
      )}
      {place === "konkan" && (
        <>
          <div className={s.flight}>
            <svg viewBox="0 0 220 90" fill="#28545e">
              <path d="M0 32Q18 23 32 35Q40 18 63 20Q43 24 33 41Q22 31 0 32M77 55Q93 42 112 53Q126 36 147 40Q127 41 113 60Q96 49 77 55M144 11Q159 6 172 16Q185 4 200 8Q182 11 173 22Q163 12 144 11" />
            </svg>
          </div>
          <div className={s.surf}>
            <Waves />
          </div>
        </>
      )}
      {place === "nilgiri" && (
        <>
          <div className={s.valley}>
            <i />
            <i />
          </div>
          <div className={s.tea}>
            <TeaSprig />
          </div>
        </>
      )}
      {place === "malabar" && (
        <div className={s.boat}>
          <Kayal />
        </div>
      )}
    </div>
  );
}

// Static when reduced motion is requested. The passage timeline moves only
// these decorative layers, independently of the guest controls.
export function Ornament({ place, act }: { place: FourthPlace; act: string }) {
  const finale = act === "finale";
  switch (place) {
    case "ganga":
      return (
        <div data-trim="aura" className={s.aura} aria-hidden>
          <svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth=".4">
            <circle r="77" />
            <circle r="80" strokeWidth="1.6" strokeDasharray=".6 2.2" />
            {Array.from({ length: 36 }, (_, i) => (
              <g key={i} transform={"rotate(" + i * 10 + ")"}>
                <path d="M-6 -81Q0 -86 0 -96Q0 -86 6 -81M0 -82V-89" />
                <circle cy="-98" r=".8" fill="currentColor" />
              </g>
            ))}
          </svg>
        </div>
      );
    case "postcard":
      return (
        <svg data-trim="postmark" className={s.stamp} aria-hidden viewBox="0 0 160 92" fill="none">
          <path
            d="M86 3H152V84H86Z"
            stroke="#b54e32"
            strokeWidth="5"
            strokeDasharray="3 2"
            fill="#ffe4a9"
          />
          <image
            href="/images/invitation-templates/scenes/pink-city-post.webp"
            x="89"
            y="6"
            width="60"
            height="75"
            preserveAspectRatio="xMidYMax slice"
          />
          <g transform="rotate(-16 71 47)" stroke="currentColor" strokeWidth="1.5">
            <circle cx="71" cy="47" r="31" />
            <circle cx="71" cy="47" r="27" />
            <path d="M42 39H100M42 55H100M65 31H77M65 63H77M39 32Q30 26 20 32T0 32M39 40Q30 34 20 40T0 40M39 48Q30 42 20 48T0 48" />
            <text
              x="71"
              y="50.5"
              fontSize="10"
              fontFamily="monospace"
              textAnchor="middle"
              letterSpacing="1"
              stroke="none"
              fill="currentColor"
            >
              JAIPUR
            </text>
          </g>
        </svg>
      );
    case "konkan":
      return act === "reply" ? null : (
        <div data-trim="tide" className={s.breaker} aria-hidden>
          <Waves />
        </div>
      );
    case "nilgiri":
      return (
        <div className={s.sprig} data-trim="sprig" aria-hidden>
          <TeaSprig />
        </div>
      );
    case "malabar":
      return (
        <div aria-hidden className={s.weave} data-trim="weave">
          <i />
          <i />
          {finale && <span>✧</span>}
        </div>
      );
  }
}

export function LastMark({ place }: { place: FourthPlace }) {
  return (
    <div className={s.farewell} data-farewell={place} aria-hidden>
      {place === "ganga" && <DeepDiya />}
      {place === "postcard" && (
        <svg viewBox="0 0 158 78" fill="none">
          <path
            d="M3 59Q60 92 63 45C64 20 23 42 66 55Q82 60 93 45"
            stroke="#37726d"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <path d="M78 29L153 3 109 69 104 46Z" fill="#e8ad61" stroke="#a54c35" />
          <path d="M78 29L153 3 104 46ZM112 40 153 3 128 62Z" fill="#d85c3d" />
          <path d="M104 46 153 3 112 40 109 69Z" fill="#763622" />
        </svg>
      )}
      {place === "konkan" && (
        <svg viewBox="0 0 126 72" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M32 47a31 31 0 0 1 62 0" fill="#ffbe80" stroke="#bd653f" />
          {[46, 54, 62].map((h, i) => (
            <path key={h} d={"M" + (7 + i * 6) + " " + h + "q12 -7 24 0t24 0t24 0t24 0t15 0"} />
          ))}
          <path d="M63 0V10M31 10 37 18M14 31 25 34M95 10 89 18M112 31 101 34" stroke="#bd653f" />
        </svg>
      )}
      {place === "nilgiri" && (
        <svg viewBox="0 0 150 106" stroke="#375332" fill="none" strokeWidth="1.8">
          <g className={s.steam} strokeLinecap="round">
            <path d="M60 35C35 11 78 20 59 4M78 34C60 19 97 16 78 2" />
          </g>
          <ellipse cx="68" cy="95" rx="60" ry="8" fill="#b8c49a" />
          <path d="M112 54C152 26 146 86 102 79" strokeWidth="6" />
          <path d="M17 47Q22 87 53 94H83Q113 87 119 47" fill="#608054" />
          <path d="M23 60Q64 74 113 60" stroke="#f1cc83" />
          <ellipse cx="68" cy="47" rx="51" ry="9" fill="#fff6da" />
          <ellipse cx="68" cy="50" rx="43" ry="5.5" stroke="none" fill="#b8642e" />
          <path d="M59 75Q70 66 82 75Q69 90 59 75Z" fill="#ebd9a4" stroke="none" />
        </svg>
      )}
      {place === "malabar" && (
        <svg viewBox="-51 -51 102 102" fill="none" stroke="#a56b1a" strokeWidth=".9">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={"rotate(" + i * 30 + ")"}>
              <path d="M0 0 Q-21 -23 0 -45 Q21 -23 0 0" fill={i % 2 ? "#ecd082" : "#fff5cc"} />
              <path d="M0 -15 Q-9 -25 0 -37 Q9 -25 0 -15" fill="#b87a22" />
              <circle r="1.6" cy="-49" fill="#c98c2e" />
            </g>
          ))}
          <circle r="15" fill="#365439" />
          <circle r="8" fill="#f9d484" />
        </svg>
      )}
    </div>
  );
}

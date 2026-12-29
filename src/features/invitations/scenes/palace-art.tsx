import type { CSSProperties } from "react";
import type { PalaceDesign } from "./heritage";
import s from "./palace.module.css";

// Stationery seal and the stitches that lace the invitation together.
function Seal() {
  return (
    <svg viewBox="0 0 250 70" fill="none" stroke="currentColor" className={s.seal}>
      <path
        data-thread=""
        pathLength="1"
        strokeDasharray="1"
        d="M1 41Q24 25 31 37C49 63 48 15 69 30S92 48 125 35Q158 22 181 37C202 52 201 6 219 32Q226 44 249 29"
      />
      <g data-seal="">
        <circle cx="125" cy="35" r="32" fill="#fdf2cc" strokeWidth="1.5" />
        <circle cx="125" cy="35" r="29" fill="#6c773f" stroke="#b68a42" />
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i} transform={"rotate(" + 22.5 * i + " 125 35)"}>
            <path
              d="M125 32C112 14 125 2 128 17Q129 24 125 32"
              stroke="#ffdc8c"
              strokeWidth=".7"
              fill={i % 2 ? "#c86312" : "#f0a421"}
            />
          </g>
        ))}
        <circle cx="125" cy="35" r="8" fill="#fff2b7" />
        <circle cx="125" cy="35" r="4" fill="#c0600c" />
      </g>
    </svg>
  );
}

function Facets() {
  return (
    <svg viewBox="0 0 210 88" className={s.facets} fill="none" stroke="#f3ce8d" strokeWidth=".9">
      {[-1, 1].map((d) => (
        <g key={d} transform={d > 0 ? "translate(210) scale(-1 1)" : undefined}>
          <path d="M2 62Q27 68 63 28Q82 3 105 5M8 67Q27 72 62 35" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={"translate(" + (14 + 15 * i) + " " + (63 - i * i * 2.4) + ")"}>
              <path d="M0 0V13M-3 17 0 12 3 17 0 22Z" fill="#e8c289" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(105 44)">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 30 + ")"}>
            <g data-mirror="">
              <path d="M0 -7 -6 -21 0 -37 6 -21Z" fill={i % 2 ? "#9262a0" : "#ffde95"} />
              <path d="M0 -8V-36L6 -21Z" fill={i % 2 ? "#ecceff" : "#b16a30"} stroke="none" />
            </g>
          </g>
        ))}
        <circle r="8" fill="#b06531" />
        <circle r="5" fill="#fffcc5" />
      </g>
    </svg>
  );
}

function Watch({ time }: { time?: string }) {
  const [hour, minute] = (time ?? "00:00").split(":").map(Number);
  return (
    <div className={s.watch} data-dial="">
      {!time ? (
        <div data-inside="" className={s.inside} />
      ) : (
        <svg viewBox="-50 -50 100 100" fill="#ffe2a4">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={"rotate(" + i * 30 + ")"}>
              <path d="M0 -46L1.8 -42L0 -37L-1.8 -42Z" />
            </g>
          ))}
          <g transform={"rotate(" + (hour * 30 + minute * 0.5) + ")"}>
            <path data-hour="" d="M-1 8V-14Q-7 -23 0 -29Q7 -23 1 -14V8Z" />
          </g>
          <g transform={"rotate(" + minute * 6 + ")"}>
            <path data-minute="" d="M-1 7V-23L-2.7 -28L0 -37L2.7 -28L1 -23V7Z" fill="#fff5da" />
          </g>
          <circle r="3.3" fill="#ac5b19" stroke="#fff0b0" strokeWidth="1.4" />
        </svg>
      )}
    </div>
  );
}

export function Keepsake({
  design,
  act,
  photo,
  time,
}: {
  design: PalaceDesign;
  act: string;
  photo: boolean;
  time?: string;
}) {
  switch (design) {
    case "shubh":
      return (
        <div aria-hidden className={s.letter}>
          <Seal />
          <div className={s.pocket} data-pocket="">
            <i />
            <i />
          </div>
        </div>
      );
    case "sheesh":
      return (
        <div className={s.hall} aria-hidden>
          {photo ? (
            <div className={s.arch} data-window="">
              <i data-flame="" />
            </div>
          ) : (
            <Facets />
          )}
          <div className={s.divider} />
        </div>
      );
    case "aks":
      return (
        <div className={s.mirror} aria-hidden data-glass="">
          <div className={s.enamel}>
            <i className={s.gleam} data-gleam="" />
            {[-1, 1].map((d) => (
              <div key={d} className={s.shutter} data-panel={d} />
            ))}
          </div>
          <i className={s.ruby} />
          <i className={s.ruby} />
        </div>
      );
    case "waqt":
      return (
        <div className={s.orbit} aria-hidden>
          {act === "finale" ? <div className={s.dance} data-dial="" /> : <Watch time={time} />}
          <i data-star="" />
        </div>
      );
    case "first-print":
      return (
        <div aria-hidden className={s.develop} data-print-photo="">
          <div className={s.exposure}>
            <i data-developer="" />
          </div>
          <i className={s.tape} />
        </div>
      );
  }
}

export function PalaceStage({ design }: { design: PalaceDesign }) {
  const film = design === "first-print";
  return (
    <div data-setting={design} className={s.setting}>
      <div className={s.backdrop} />
      {design === "shubh" && (
        <div className={s.garlands}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              {Array.from({ length: i % 3 === 0 ? 12 : 7 }, (_, j) => (
                <i key={j} />
              ))}
            </div>
          ))}
        </div>
      )}
      {design === "sheesh" && <div className={s.halo} />}
      {design === "aks" && (
        <div className={s.sides}>
          <i />
          <i />
        </div>
      )}
      {design === "waqt" && (
        <div className={s.heavens}>
          <i />
          <i />
        </div>
      )}
      {film ? (
        <div className={s.reel}>
          {[
            "walk",
            "mehendi",
            "rings",
            "sangeet",
            "wedding",
            "palace",
            "reception",
            "walk",
            "rings",
            "wedding",
            "walk",
            "palace",
          ].map((image, i) => (
            <div
              key={i}
              style={{
                backgroundImage: "url(/images/invitation-templates/jaipur/" + image + ".webp)",
              }}
            />
          ))}
        </div>
      ) : (
        <div className={s.dust}>
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  left: ((i * 53 + 12) % 99) + "%",
                  top: ((i * 31 + 4) % 97) + "%",
                  animationDelay: -i * 1.71 + "s",
                  animationDuration: 4 + ((i * 7) % 8) + "s",
                  "--drift": (i % 2 ? 1 : -1) * (5 + (i % 6)) + "vw",
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

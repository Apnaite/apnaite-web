import type { CSSProperties } from "react";
import type { EntrancePlace } from "./content";
import s from "./venue-journey.module.css";

type Journey = Exclude<EntrancePlace, "ayodhya" | "temple" | "haveli">;

function Jasmine() {
  return (
    <div className={s.strands}>
      {[-1, 1].map((side) => (
        <div key={side} className={s.curtain} data-left={side < 0 || undefined}>
          {Array.from({ length: 7 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  left: i * 8 + "%",
                  top: -((i * 13) % 17) + "%",
                  animationDelay: i * 0.106 + "s",
                  "--sweep": 58 - i * 6 + "deg",
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Lake() {
  return (
    <>
      <div className={s.reflections} />
      <div className={s.water}>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className={s.boat}>
        <div />
      </div>
    </>
  );
}

function Train() {
  return (
    <>
      <div className={s.steam} />
      <div className={s.platform}>
        <i />
        <i />
        <i />
      </div>
      <div className={s.carriage} />
    </>
  );
}

function Pines() {
  return (
    <>
      <div className={s.grove}>
        <i />
        <i />
        <i />
      </div>
      <div className={s.trees}>
        <i />
        <i />
      </div>
    </>
  );
}

// Stable, independent streak lengths avoid concentric rings and hydration drift.
function streak(index: number, seed: number) {
  const phase = Math.sin(47 * index + seed) * 839.174;
  return phase - Math.floor(phase);
}

function Fort() {
  return (
    <>
      {/* Delays and angles are deterministic so replays and the gallery clip match. */}
      {[1.7, 2.38, 3.25, 4.85, 6.05].map((delay, n) => (
        <div key={delay} className={s.shell} style={{ "--time": delay + "s" } as CSSProperties}>
          <i className={s.comet} />
          <div className={s.burst}>
            <span className={s.flash} />
            {Array.from({ length: 48 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    rotate: i * 137.5 + streak(i, n) * 6 + "deg",
                    "--radius": 0.14 + 0.9 * streak(i, n + 2),
                    "--duration": 1.15 + 0.87 * streak(i, n + 4) + "s",
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      ))}
      <div className={s.terrace} />
    </>
  );
}

const journeys = {
  jasmine: Jasmine,
  lake: Lake,
  train: Train,
  pine: Pines,
  fort: Fort,
} satisfies Record<Journey, () => React.ReactNode>;

export function VenueJourney({ place }: { place: Journey }) {
  const Layers = journeys[place];
  return (
    <div className={s.journey} aria-hidden>
      <div className={s.view} />
      <Layers />
    </div>
  );
}

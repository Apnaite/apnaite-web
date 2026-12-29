import { ArrowDown, RotateCcw } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useNameReveal } from "./use-name-reveal";
import { weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import type { EntrancePlace } from "./content";
import { KedarYatra, LakshmiAshirwad, VrindavanJhula } from "./devotional";
import { KhatuShyam } from "./khatu-shyam";
import { RamMandir } from "./ram-mandir";
import { VenueJourney } from "./venue-journey";
import s from "./entrance.module.css";

const blessings: Partial<Record<EntrancePlace, string>> = {
  khatu: "॥ जय श्री श्याम ॥",
  ayodhya: "॥ श्री सीताराम ॥",
  lakshmi: "॥ श्री महालक्ष्म्यै नमः ॥",
  kedar: "॥ ॐ नमः शिवाय ॥",
  vrindavan: "॥ राधे राधे ॥",
};

export function Entrance({
  animationKey,
  place,
  invitation,
  waiting,
  replay,
  children,
}: {
  animationKey: number;
  place: EntrancePlace;
  invitation: BloomInvitation;
  waiting: boolean;
  replay: () => void;
  children: ReactNode;
}) {
  const { stage, heading, locked, skip, showInvitation } = useNameReveal(
    animationKey,
    waiting,
    replay,
  );
  const { names, venue, weddingDate } = invitation;
  return (
    <>
      <section
        ref={stage}
        key={animationKey}
        data-locked={locked || undefined}
        className={s.stage}
        data-waiting={waiting || undefined}
        data-editor-section="cover"
      >
        {place === "lakshmi" ? (
          <LakshmiAshirwad />
        ) : place === "kedar" ? (
          <KedarYatra />
        ) : place === "vrindavan" ? (
          <VrindavanJhula />
        ) : place === "khatu" ? (
          <KhatuShyam />
        ) : place === "ayodhya" ? (
          <RamMandir />
        ) : place === "temple" || place === "haveli" ? (
          <div className={s.lens} aria-hidden>
            {/* A single camera passes the hinged doors, then two pairs of columns. */}
            <div className={s.camera}>
              <div className={s.hall} />
              <div className={s.far}>
                <i />
                <i />
              </div>
              <div className={s.near}>
                <i />
                <i />
              </div>
              <div className={s.portal}>
                <div className={s.wall} />
                <div className={s.left} />
                <div className={s.right} />
              </div>
            </div>
          </div>
        ) : (
          <VenueJourney place={place} />
        )}
        <div className={s.light} aria-hidden />
        {place !== "fort" && place !== "lake" && (
          <div className={s.air} aria-hidden>
            {Array.from({ length: 30 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    left: ((i * 37) % 100) + "%",
                    animationDelay: (place === "kedar" ? -1 : 1) * (((i * 19) % 50) / 10) + "s",
                    "--side": (i % 2 ? 1 : -1) * (4 + (i % 10)) + "vw",
                    "--size": 2 + (i % 4) + "px",
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
        {waiting && (
          <button data-open-invitation className={s.enter} onClick={replay}>
            Scroll to enter <ArrowDown size={16} />
          </button>
        )}
        {locked && (
          <button className={s.skip} onClick={skip}>
            Skip opening <ArrowDown size={14} />
          </button>
        )}
        <div className={s.inscription} inert={waiting}>
          {blessings[place] && (
            <p className={s.blessing} lang="hi">
              {blessings[place]}
            </p>
          )}
          <p className={s.intro}>The wedding of</p>
          <h1 ref={heading} data-long={names.join("").length > 17 || undefined}>
            <span>{names[0]}</span>
            <em>&amp;</em>
            <span>{names[1]}</span>
          </h1>
          <p className={s.date}>{weddingDateLabel(weddingDate)}</p>
          <p className={s.venue}>{venue}</p>
          <div className={s.actions}>
            <button onClick={showInvitation}>
              The invitation <ArrowDown size={16} />
            </button>
            <button onClick={replay} aria-label="Replay entrance">
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </section>
      <div className={s.chapters}>{children}</div>
    </>
  );
}

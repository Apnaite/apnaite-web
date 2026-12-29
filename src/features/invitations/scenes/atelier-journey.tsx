import { ArrowDown, RotateCcw } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useNameReveal } from "./use-name-reveal";
import { AtelierOpening } from "./atelier";
import { openingHint, type Scene } from "./content";
import s from "./scene.module.css";
import styles from "./atelier-journey.module.css";

export function AtelierJourney({
  scene,
  invitation,
  animationKey,
  waiting,
  replay,
  children,
}: {
  scene: Scene;
  invitation: BloomInvitation;
  animationKey: number;
  waiting: boolean;
  replay: () => void;
  children: ReactNode;
}) {
  const { names, weddingDate, venue } = invitation;
  const { stage, heading, locked, skip, showInvitation } = useNameReveal(
    animationKey,
    waiting,
    replay,
  );
  return (
    <>
      <section
        key={animationKey}
        ref={stage}
        className={styles.stage}
        data-editor-section="cover"
        data-locked={locked || undefined}
      >
        <div className={s.book}>
          <div className={s.cover} data-waiting={waiting || undefined}>
            {waiting && (
              <button type="button" data-open-invitation className={s.hint} onClick={replay}>
                {openingHint(scene.id)} <ArrowDown size={14} />
              </button>
            )}
            {scene.art && <AtelierOpening motion={scene.art.motion} names={names} />}
            <div className={s.copy}>
              <p className={s.label}>The wedding of</p>
              <h1 ref={heading}>
                {names.map((name, i) => (
                  <span
                    key={i}
                    data-long={name.length > 10 || undefined}
                    style={{ "--letters": Math.max(1, Array.from(name).length) } as CSSProperties}
                  >
                    {i === 1 && <em>&amp;</em>}
                    {name}
                  </span>
                ))}
              </h1>
              <p className={s.date}>{weddingDateLabel(weddingDate)}</p>
              <p>{venue}</p>
            </div>
            {locked && (
              <button type="button" data-open-invitation className={styles.skip} onClick={skip}>
                Skip opening <ArrowDown size={14} />
              </button>
            )}
            <div className={styles.controls} inert={locked}>
              <button
                type="button"
                data-open-invitation
                className={s.down}
                onClick={showInvitation}
              >
                The invitation <ArrowDown size={14} />
              </button>
              <button
                type="button"
                className={s.down}
                aria-label="Replay entrance"
                onClick={replay}
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className={styles.chapters}>{children}</div>
    </>
  );
}

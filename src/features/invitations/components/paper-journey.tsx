import type { ReactNode } from "react";
import type { BloomInvitation } from "../bloom/content";
import { HeritageJourney } from "../scenes/heritage-journey";
import { useInvitationReveal } from "./use-invitation-reveal";
import s from "./paper-journey.module.css";

export type PaperReveal = Pick<
  ReturnType<typeof useInvitationReveal>,
  "open" | "openFromTap" | "title"
>;
const hold = { rambagh: 1550, rosewater: 880, bloom: 950 };

export function PaperJourney({
  design,
  invitation,
  sample,
  children,
}: {
  design: keyof typeof hold;
  invitation: BloomInvitation;
  sample: boolean;
  children: (cover: PaperReveal) => ReactNode;
}) {
  const { stage, locked, skip, replay, play, ...cover } = useInvitationReveal(hold[design]);
  return (
    <>
      <section
        key={play}
        ref={stage}
        className={s.cover}
        data-paper={design}
        data-editor-section="cover"
        data-locked={locked || undefined}
        data-waiting={!cover.open || undefined}
      >
        {children(cover)}
        {locked && (
          <button type="button" className={s.skip} onClick={skip}>
            Skip opening
          </button>
        )}
      </section>
      <div className={s.pages}>
        <HeritageJourney design={design} invitation={invitation} sample={sample} replay={replay} />
      </div>
    </>
  );
}

import { scenes, previewInstruction } from "../scenes/content";
/**
 * Every design a saved invitation can use, by renderer slug (the API's templateSlug). Keep in step
 * with backend/src/events/templates.ts.
 */
import { bloomDesign, bloomSample, type BloomInvitation } from "../bloom/content";
import { jaipurDesigns, jaipurSample } from "../jaipur/content";
import { kashtiDesign, kashtiSample } from "../kashti/content";
import { qatraDesign, qatraSample } from "../qatra/content";
import { rambaghDesign, rambaghSample } from "../rambagh/content";
import { rosewaterDesign, rosewaterSample } from "../rosewater/content";
import { sheeshMahalDesign, sheeshMahalSample } from "../sheesh-mahal/content";
import { shubhVivahDesign, shubhVivahSample } from "../shubh-vivah/content";
import { findCardDesign, type CardDesign } from "../two-page/content";

export type AnimatedDesign = {
  kind: "animated";
  design: { id: string; title: string; guest: string };
  sample: BloomInvitation;
  previewInstruction?: string;
};

export type CardDesignEntry = { kind: "card"; design: CardDesign };

const animated: AnimatedDesign[] = [
  ...scenes.map((design) => ({
    kind: "animated" as const,
    design,
    sample: design.sample,
    previewInstruction: previewInstruction(design.id),
  })),
  ...jaipurDesigns.map((design) => ({
    kind: "animated" as const,
    design,
    sample: jaipurSample,
    previewInstruction: design.gesture + " or scroll once to open the invitation.",
  })),
  {
    kind: "animated",
    design: qatraDesign,
    sample: qatraSample,
    previewInstruction:
      "Tap the drop or scroll once to watch the lotus open and reveal your invitation.",
  },
  {
    kind: "animated",
    design: kashtiDesign,
    sample: kashtiSample,
    previewInstruction: "Tap or scroll once to sail to the next part of the celebration.",
  },
  { kind: "animated", design: bloomDesign, sample: bloomSample },
  { kind: "animated", design: rambaghDesign, sample: rambaghSample },
  { kind: "animated", design: rosewaterDesign, sample: rosewaterSample },
  {
    kind: "animated",
    design: sheeshMahalDesign,
    sample: sheeshMahalSample,
    previewInstruction: "Scroll inside to light the lamp and open the invitation.",
  },
  {
    kind: "animated",
    design: shubhVivahDesign,
    sample: shubhVivahSample,
    previewInstruction: "Tap the envelope or scroll inside to enter the wedding courtyard.",
  },
];

export function findDesign(slug: string): AnimatedDesign | CardDesignEntry | null {
  const entry = animated.find(({ design }) => design.id === slug);
  if (entry) return entry;
  const card = findCardDesign(slug);
  return card ? { kind: "card", design: card } : null;
}

/** Link tokens are 12 letters and digits (no 0, 1, l or o); design ids must not match this pattern. */
export function isLinkToken(value: string) {
  return /^[a-km-np-z2-9]{12}$/.test(value);
}

export function previewImage(entry: AnimatedDesign | CardDesignEntry) {
  return entry.kind === "card"
    ? entry.design.artwork
    : `/images/invitation-previews/${entry.design.id}.webp`;
}

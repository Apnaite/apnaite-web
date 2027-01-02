import type { BloomInvitation } from "./content";

export type InvitingSide = "bride" | "groom";
type Couple = Pick<BloomInvitation, "names" | "family"> & { invitingSide?: InvitingSide };

// These examples list the groom first in the catalogue. Only reorder the
// editor's placeholders and live cover, never the original design or a draft.
const groomFirstSamples = new Set(["blue-hour", "rambagh-palace", "shubh-vivah"]);

export function sampleForSide(id: string, sample: BloomInvitation, side: InvitingSide) {
  const first = groomFirstSamples.has(id) ? "groom" : "bride";
  return first === side ? sample : { ...sample, names: reversed(sample.names) };
}

export function partnerLabels(side?: InvitingSide) {
  return side === "groom" ? ["Groom", "Bride"] : ["Bride", "Groom"];
}

function reversed([first, second]: [string, string]): [string, string] {
  return [second, first];
}

// The draft remembers the choice. The invitation and guest link only need the
// resulting order, with each person's formal name and blessings kept together.
export function chooseSide<T extends Couple>(draft: T, invitingSide: InvitingSide): T {
  if (draft.invitingSide === invitingSide) return draft;
  const { family } = draft;
  return {
    ...draft,
    invitingSide,
    names: reversed(draft.names),
    family: family && {
      ...family,
      fullNames: family.fullNames && reversed(family.fullNames),
      blessings: reversed(family.blessings),
    },
  };
}

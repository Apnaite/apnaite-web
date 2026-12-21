import { jaipurDesigns } from "../jaipur/content";
import { scenes } from "../scenes/content";
import { bloomDesign } from "../bloom/content";
import { kashtiDesign } from "../kashti/content";
import { qatraDesign } from "../qatra/content";
import { rambaghDesign } from "../rambagh/content";
import { rosewaterDesign } from "../rosewater/content";
import { sheeshMahalDesign } from "../sheesh-mahal/content";
import { shubhVivahDesign } from "../shubh-vivah/content";

const designs = [
  rambaghDesign,
  bloomDesign,
  rosewaterDesign,
  sheeshMahalDesign,
  ...scenes.filter(({ entry }) => entry),
  ...scenes.filter(({ art }) => art),
  shubhVivahDesign,
  kashtiDesign,
  qatraDesign,
  ...jaipurDesigns,
  ...scenes.filter(({ art, entry }) => !art && !entry),
] as const;

const presentation = {
  kashti: {
    style: "Lake Pichola",
    description:
      "Sail into Udaipur for a lakeside wedding, from a sunset serenade to the sacred fire.",
    previewHoldMs: 24000,
  },
  qatra: {
    style: "Lakeside engagement",
    description: "A lotus rises from the water and opens to reveal two rings.",
    previewHoldMs: 15000,
  },
  "rambagh-palace": {
    style: "Heirloom scroll",
    description: "An illustrated floral scroll with a graceful, traditional reveal.",
  },
  "bloom-and-brass": {
    style: "Botanical garden",
    description: "Hand-painted florals and a brass scroll, made to unfold.",
  },
  "rosewater-folio": {
    style: "Keepsake folio",
    description: "A soft floral invitation framed like a letter to keep.",
  },
  "sheesh-mahal": {
    style: "Palace after dark",
    description: "A candlelit palace entrance with a diya-lit reveal.",
  },
  "shubh-vivah": {
    style: "Marigold courtyard",
    description: "A cream envelope opens onto a sunlit wedding aisle and mandap.",
    previewHoldMs: 7200,
  },
} as const;

export type InvitationTemplate = Pick<
  (typeof designs)[number],
  "id" | "title" | "guest" | "editor"
> & {
  style: string;
  description: string;
  poster: string;
  video: string;
  previewHoldMs?: number;
};

const previewVersions: Partial<Record<InvitationTemplate["id"], string>> = {
  [shubhVivahDesign.id]: "?v=centered-entrance",
  "ram-mandir": "?v=single-gate",
};

export const invitationTemplates: readonly InvitationTemplate[] = designs.map((design) => {
  const { id, title, guest, editor } = design;
  const { style, description, previewHoldMs } =
    "style" in design ? design : { previewHoldMs: undefined, ...presentation[design.id] };
  return {
    id,
    title,
    guest,
    editor,
    style,
    description,
    previewHoldMs,
    poster: `/images/invitation-previews/${id}.webp`,
    video: `/videos/invitation-previews/${id}.mp4${previewVersions[id] ?? ""}`,
  };
});

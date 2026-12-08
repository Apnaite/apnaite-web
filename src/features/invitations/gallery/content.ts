import { bloomDesign } from "../bloom/content";
import { rambaghDesign } from "../rambagh/content";
import { rosewaterDesign } from "../rosewater/content";

const designs = [rambaghDesign, bloomDesign, rosewaterDesign] as const;

export type InvitationTemplate = Pick<(typeof designs)[number], "id" | "title" | "guest"> & {
  poster: string;
  video: string;
};

export const invitationTemplates: readonly InvitationTemplate[] = designs.map(
  ({ id, title, guest }) => ({
    id,
    title,
    guest,
    poster: `/images/invitation-previews/${id}.webp`,
    video: `/videos/invitation-previews/${id}.mp4`,
  }),
);

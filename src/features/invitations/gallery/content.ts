import { bloomDesign } from "../bloom/content";
import { rambaghDesign } from "../rambagh/content";
import { rosewaterDesign } from "../rosewater/content";
import { sheeshMahalDesign } from "../sheesh-mahal/content";

const designs = [rambaghDesign, bloomDesign, rosewaterDesign, sheeshMahalDesign] as const;

export type InvitationTemplate = Pick<
  (typeof designs)[number],
  "id" | "title" | "guest" | "editor"
> & {
  poster: string;
  video: string;
};

export const invitationTemplates: readonly InvitationTemplate[] = designs.map(
  ({ id, title, guest, editor }) => ({
    id,
    title,
    guest,
    editor,
    poster: `/images/invitation-previews/${id}.webp`,
    video: `/videos/invitation-previews/${id}.mp4`,
  }),
);

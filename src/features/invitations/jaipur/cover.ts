import { weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";

const format = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function coverDetails({ names, venue, weddingDate }: BloomInvitation, sample: boolean) {
  const [first, second] = names;
  return {
    first,
    second,
    initials: names.map((name) => Array.from(name)[0]?.toUpperCase()).join(" & "),
    date: format.format(new Date(weddingDate + "T00:00:00Z")),
    weekday: weddingDateLabel(weddingDate),
    numeric: weddingDate.split("-").reverse().join(" · "),
    place: sample ? "Jaipur" : venue,
  };
}
export type Cover = ReturnType<typeof coverDetails>;
export type OpeningProps = {
  phase: "closed" | "opening" | "open";
  onDone: () => void;
  cover: Cover;
};

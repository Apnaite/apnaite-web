import type { CardDetails } from "../two-page/details";
import { weddingDateLabel } from "./calendar";
import type { BloomInvitation } from "./content";

function longDate(date: string) {
  const day = Number(date.slice(-2));
  const suffix = day >= 11 && day <= 13 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th");
  return weddingDateLabel(date).replace(/\b\d{1,2}\b/, day + suffix);
}

export function weddingMessage(
  invite: BloomInvitation | CardDetails,
  occasion: "Wedding" | "Engagement" = "Wedding",
) {
  const animated = "weddingDate" in invite;
  const date = animated ? invite.weddingDate : invite.date;
  const hosts = animated ? invite.family?.hosts.trim() || invite.names.join(" & ") : invite.title;
  const venue = [invite.venue, invite.address.replace(/\s*\n\s*/g, ", ")]
    .filter((part, i, parts) => part && parts.indexOf(part) === i)
    .join(", ")
    .replace(/[.,]+$/, "");

  return [
    "॥ Shree Ganeshaya Namah ॥",
    "🌸 Warm Invitation! 🌸",
    animated && occasion === "Engagement"
      ? `We warmly invite you and your family to celebrate the engagement of ${invite.names.join(" & ")}. Please join us as they exchange rings and begin a new chapter together.`
      : "On the auspicious occasion of a wedding in our family, we cordially invite you and your entire family to be a part of our joyous celebration.",
    `💐 ${occasion} Date: ${longDate(date)}`,
    `📍 Venue: ${venue}.`,
    animated && invite.mapUrl && `📌 Google Maps Location: ${invite.mapUrl}`,
    "Your presence will be the most precious gift for us. We eagerly look forward to welcoming you and celebrating this beautiful occasion together!",
    `With Best Regards,\n॥ ${hosts} ॥`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

import { routes } from "@/config/routes";
import type { BloomInvitation, BloomEvent } from "../bloom/content";
import type { EditorSection } from "../components/editor-preview";

export const kashtiDesign = {
  id: "kashti",
  title: "Kashti",
  guest: routes.guestInvitation("kashti"),
  editor: routes.customizeInvitation("kashti"),
} as const;
export const kashtiSample: BloomInvitation = {
  names: ["Meera", "Arjun"],
  weddingDate: "2027-11-20",
  venue: "Jagmandir Island Palace",
  address: "Lake Pichola, Udaipur, Rajasthan",
  mapUrl: "",
  hostPhone: "",
  galleryUrl: "",
  family: { hosts: "The Shah & Mehta families", blessings: ["", ""] },
  events: [
    {
      title: "Mehendi",
      date: "2027-11-19",
      time: "15:30",
      location: "The Palace Garden",
      outfit: "Florals & sunshine shades",
      description: "",
    },
    {
      title: "Sangeet",
      date: "2027-11-19",
      time: "19:30",
      location: "The Lake Terrace",
      outfit: "Midnight blues & a touch of gold",
      description: "",
    },
    {
      title: "The Pheras",
      date: "2027-11-20",
      time: "17:30",
      location: "The Lakeside Mandap",
      outfit: "Traditional Indian attire",
      description: "",
    },
  ],
};

export type Chapter = {
  section: EditorSection;
  label: string;
  scene: number;
  event?: BloomEvent;
  act?: "wishes" | "reply";
};
export function chaptersFor(inv: BloomInvitation): Chapter[] {
  // Only build stops for the functions returned for this guest. Artwork is
  // selected by the ceremony, not by its index on the host's full itinerary.
  const stops: Chapter[] = [{ section: "cover", scene: 0, label: "The wedding" }];
  if (inv.family) stops.push({ section: "family", scene: 1, label: "The invitation" });
  for (const event of inv.events) {
    const scene = /phera|wedding|ceremony|vivah|shaadi|shadi/i.test(event.title)
      ? 4
      : /sangeet|dance|music|reception|cocktail|party/i.test(event.title)
        ? 3
        : 2;
    stops.push({ section: "functions", scene, label: event.title, event });
  }
  stops.push(
    { section: "venue", scene: 5, label: "The venue" },
    { section: "extras", scene: 6, label: "RSVP", act: "reply" },
    { section: "extras", scene: 6, label: "Guestbook", act: "wishes" },
  );
  return stops;
}

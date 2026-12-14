import type { BloomInvitation } from "../bloom/content";
import { routes } from "@/config/routes";

function scene<const T extends string>(
  id: T,
  title: string,
  style: string,
  description: string,
  names: BloomInvitation["names"],
  venue: string,
  address: string,
  day: string,
  opening: string,
) {
  const sample: BloomInvitation = {
    names,
    weddingDate: day,
    venue,
    address,
    mapUrl: "",
    hostPhone: "",
    family: { hosts: "Together with our families", blessings: ["", ""] },
    events: [
      {
        title: opening,
        date: day,
        time: "10:00",
        description: "Join us in the courtyard for music and a family brunch.",
        outfit: "Sunlit pastels",
      },
      {
        title: "The pheras",
        date: day,
        time: "17:30",
        description: "Gather by the mandap as we take our seven vows.",
      },
      {
        title: "Dinner & dancing",
        date: day,
        time: "20:00",
        description: "The first dance is ours. The rest are yours.",
      },
    ],
  };
  return {
    id,
    title,
    guest: routes.guestInvitation(id),
    editor: routes.customizeInvitation(id),
    style,
    description,
    sample,
    previewHoldMs: 10500,
  };
}
export const scenes = [
  scene(
    "lotus-dawn",
    "Lotus Dawn",
    "Palace letter",
    "A blush letter opens over a lotus lake at sunrise.",
    ["Anika", "Rohan"],
    "Gulab Mahal",
    "Amer Road, Jaipur",
    "2027-02-14",
    "Haldi",
  ),
  scene(
    "jashn-noir",
    "Jashn",
    "Blue city",
    "Gold fireworks light the rooftops of Jodhpur.",
    ["Tara", "Veer"],
    "The Fort Terrace",
    "Navchokiya, Jodhpur",
    "2027-03-07",
    "Mehendi",
  ),
  scene(
    "mor-bagh",
    "Mor Bagh",
    "Peacock garden",
    "Gilded doors open onto a garden of peacocks and jasmine.",
    ["Diya", "Kabir"],
    "The Jasmine Bagh",
    "Fateh Sagar, Udaipur",
    "2027-04-18",
    "Haldi",
  ),
];
export type Scene = (typeof scenes)[number];
export const findScene = (id: string) => scenes.find((scene) => scene.id === id);
export const previewInstruction = (id: string) =>
  id === "lotus-dawn"
    ? "Scroll inside the invitation to open the lotus envelope."
    : id === "mor-bagh"
      ? "Scroll inside the invitation to open the peacock doors."
      : "The invitation opens automatically. Scroll down to see the celebrations.";

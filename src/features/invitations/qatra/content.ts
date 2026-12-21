import { routes } from "@/config/routes";
import type { BloomInvitation } from "../bloom/content";

export const qatraDesign = {
  id: "qatra",
  title: "Qatra",
  guest: routes.guestInvitation("qatra"),
  editor: routes.customizeInvitation("qatra"),
} as const;

export const qatraSample: BloomInvitation = {
  names: ["Aanya", "Vihaan"],
  weddingDate: "2027-02-14",
  venue: "The Leela Palace",
  address: "Lake Pichola, Udaipur, Rajasthan",
  mapUrl: "",
  hostPhone: "",
  family: { hosts: "Together with our families", blessings: ["", ""] },
  events: [
    {
      title: "Ring ceremony",
      date: "2027-02-14",
      time: "18:30",
      description: "Join us by the lake as we exchange rings at sunset.",
    },
    {
      title: "Dinner by the lake",
      date: "2027-02-14",
      time: "20:00",
      description: "Stay for a toast and dinner under the stars.",
    },
  ],
};

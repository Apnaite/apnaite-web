import { routes } from "@/config/routes";

import type { CardDetails } from "./details";

const cards = [
  {
    id: "ivory-marigold",
    title: "Ivory Marigold",
    occasion: "Wedding",
    coverLabel: "Together with our families",
    description: "Pressed marigolds and fine gold rules on warm cotton paper.",
    sample: {
      title: "Aditi & Vihaan",
      date: "2027-02-12",
      time: "17:30",
      venue: "The Gulmohar Lawn",
      address: "Amer Road, Jaipur, Rajasthan",
      note: "Join us for the pheras at sunset, followed by dinner.",
      whatsapp: "",
    },
  },
  {
    id: "indigo-heirloom",
    title: "Indigo Heirloom",
    occasion: "Wedding",
    coverLabel: "The wedding of",
    description: "A hand-printed indigo floral border on softly textured ivory.",
    sample: {
      title: "Leela & Arjun",
      date: "2027-03-07",
      time: "11:00",
      venue: "The Banyan Courtyard",
      address: "Sadashivanagar, Bengaluru, Karnataka",
      note: "We’d love to have you with us for the ceremony and family lunch.",
      whatsapp: "",
    },
  },
  {
    id: "champagne-evening",
    title: "Champagne Evening",
    occasion: "Reception",
    coverLabel: "A wedding reception for",
    description: "Fine brass-foil geometry and editorial serif type on champagne paper.",
    sample: {
      title: "Isha & Dev",
      date: "2027-02-21",
      time: "19:00",
      venue: "The Glass Pavilion",
      address: "Lodhi Road, New Delhi",
      note: "An evening of dinner, toasts and dancing.",
      whatsapp: "",
    },
  },
  {
    id: "berry-birthday",
    title: "Berry Birthday",
    occasion: "Birthday",
    coverLabel: "Join us to celebrate",
    description: "A ribbon-tied card with strawberry pink paper and a vintage cake.",
    sample: {
      title: "Mira turns 30",
      date: "2027-03-13",
      time: "20:00",
      venue: "The Terrace Room",
      address: "Bandra West, Mumbai, Maharashtra",
      note: "Come for cake, stay for the dancing.",
      whatsapp: "",
    },
  },
  {
    id: "olive-terracotta",
    title: "Olive & Terracotta",
    occasion: "Housewarming",
    coverLabel: "Join us for Griha Pravesh",
    description: "Mango leaves, a terracotta diya and hand-drawn kolam on warm paper.",
    sample: {
      title: "The Mehta family",
      date: "2027-03-20",
      time: "10:30",
      venue: "Our new home",
      address: "Kalyani Nagar, Pune, Maharashtra",
      note: "Join us for a puja, followed by lunch.",
      whatsapp: "",
    },
  },
] as const satisfies readonly {
  id: string;
  title: string;
  occasion: string;
  coverLabel: string;
  description: string;
  sample: CardDetails;
}[];

export const cardDesigns = cards.map((card) => ({
  ...card,
  artwork: "/images/invitation-templates/two-page/" + card.id + ".webp",
  guest: routes.guestInvitation(card.id),
  editor: routes.customizeInvitation(card.id),
}));

export type CardDesign = (typeof cardDesigns)[number];

export function findCardDesign(id: string) {
  return cardDesigns.find((card) => card.id === id);
}

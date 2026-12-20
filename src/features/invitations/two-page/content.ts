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
  {
    id: "parrot-garden",
    title: "Parrot Garden",
    occasion: "Mehendi",
    coverLabel: "Join us for the Mehendi of",
    description: "Green parakeets and pomegranates on pistachio paper.",
    sample: {
      title: "Naina & Rishi",
      date: "2027-02-18",
      time: "15:00",
      venue: "The Mango Orchard",
      address: "Civil Lines, Jaipur, Rajasthan",
      note: "Come early for henna, chai and a few rounds of dholki.",
      whatsapp: "",
    },
  },
  {
    id: "moonlit-lake",
    title: "Moonlit Lake",
    occasion: "Sangeet",
    coverLabel: "An evening of Sangeet for",
    description: "A lakeside palace traced in gold beneath a midnight sky.",
    sample: {
      title: "Rhea & Aman",
      date: "2027-02-19",
      time: "19:30",
      venue: "The Lake Terrace",
      address: "Lake Pichola, Udaipur, Rajasthan",
      note: "The family performances start at eight. Bring your dancing shoes!",
      whatsapp: "",
    },
  },
  {
    id: "saffron-sun",
    title: "Saffron Sun",
    occasion: "Haldi",
    coverLabel: "Celebrate the Haldi of",
    description: "Pink elephants and marigold garlands on sunlit yellow paper.",
    sample: {
      title: "Kavya & Jai",
      date: "2027-02-20",
      time: "10:00",
      venue: "The Jasmine Lawn",
      address: "Juhu, Mumbai, Maharashtra",
      note: "Wear a splash of yellow and stay for a family brunch.",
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

// The artwork is selected locally, while the display title can change in the catalogue.
export type CardDesign = Omit<(typeof cardDesigns)[number], "title"> & { title: string };

export function findCardDesign(id: string) {
  return cardDesigns.find((card) => card.id === id);
}

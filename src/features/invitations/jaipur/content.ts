import { routes } from "@/config/routes";
import type { BloomInvitation } from "../bloom/content";

const day = "Light silks, playful florals and a little sunshine.";
const night = "Deep jewel tones, velvet and a touch of gold.";
export const jaipurSample: BloomInvitation = {
  names: ["Sahiba", "Armaan"],
  weddingDate: "2028-02-14",
  venue: "Rambagh Palace",
  address: "Bhawani Singh Road, Jaipur, Rajasthan",
  mapUrl: "",
  hostPhone: "",
  galleryUrl: "",
  family: {
    hosts: "With the blessings of our families",
    fullNames: ["Sahiba Kapoor", "Armaan Mehra"],
    blessings: ["Daughter of Kavita & Sanjay Kapoor", "Son of Simran & Vikram Mehra"],
  },
  events: [
    {
      title: "Mehendi",
      date: "2028-02-13",
      time: "11:00",
      location: "The Mughal Garden",
      outfit: day,
      description: "Find Armaan’s name hidden in the henna on Sahiba’s hands.",
    },
    {
      title: "Sangeet",
      date: "2028-02-13",
      time: "19:00",
      location: "Kesar Bagh",
      outfit: night,
      description: "Our families have been rehearsing. Come cheer them on under the stars.",
    },
    {
      title: "Wedding",
      date: "2028-02-14",
      time: "16:00",
      location: "The Palace Lawns",
      outfit: day,
      description: "Bless us as we take our seven steps together around the sacred fire.",
    },
    {
      title: "Reception",
      date: "2028-02-14",
      time: "20:00",
      location: "The Grand Ballroom",
      outfit: night,
      description: "Join us for dinner and our first dance as husband and wife.",
    },
  ],
};

const collection = [
  {
    id: "aks",
    title: "Aks",
    style: "Heirloom mirror",
    description: "A jewelled box opens to reveal a bridal portrait in its mirror.",
    gesture: "Tap the jewel",
    cue: "clasp",
  },
  {
    id: "waqt",
    title: "Waqt",
    style: "Midnight in Jaipur",
    description: "At midnight, a gold pocket watch opens onto a moonlit dance.",
    gesture: "Tap the watch",
    cue: "tick",
  },
  {
    id: "first-print",
    title: "First Print",
    style: "Vintage camera",
    description: "A ruby shutter releases three prints that develop before your eyes.",
    gesture: "Tap the ruby",
    cue: "shutter",
  },
  {
    id: "neel",
    title: "Neel",
    style: "Indigo block print",
    description: "A carved lotus stamps the paper as indigo cloth unfurls over a Jaipur courtyard.",
    gesture: "Tap the block",
    cue: "press",
  },
] as const;
export const jaipurDesigns = collection.map((design) => ({
  ...design,
  guest: routes.guestInvitation(design.id),
  editor: routes.customizeInvitation(design.id),
  previewHoldMs: 12000,
}));
export type JaipurDesign = (typeof jaipurDesigns)[number];
export function findJaipur(slug: string) {
  return jaipurDesigns.find(({ id }) => id === slug);
}

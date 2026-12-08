import type { BloomInvitation } from "../bloom/content";

export const rambaghDesign = {
  id: "rambagh-palace",
  title: "Rambagh Palace",
  guest: "/i/rambagh-palace",
  editor: "/designs/rambagh-palace/customize",
  images: "/images/invitation-templates/rambagh-palace",
} as const;

export const rambaghSample: BloomInvitation = {
  names: ["Vivek", "Tanya"],
  weddingDate: "2027-02-21",
  venue: "Rambagh Palace",
  address: "Bhawani Singh Road, Jaipur, Rajasthan",
  mapUrl: "",
  hostPhone: "",
  galleryUrl: "",
  family: {
    hosts: "Smt. Meera Kapoor",
    blessings: ["Lt. Shri Ramesh Kapoor", "Smt. Kamla Kapoor"],
    fullNames: ["Vivek Sharma", "Tanya Kapoor"],
  },
  events: [
    {
      title: "Mehndi",
      date: "2027-02-20",
      time: "11:00",
      description: "Join us for a colourful morning of mehendi, laughter and music",
      outfit: "Shades of green",
      location: "Poolside",
      subSchedule: "",
    },
    {
      title: "Sangeet",
      date: "2027-02-20",
      time: "19:00",
      description: "A night of song, dance, laughter and unforgettable memories",
      outfit: "Jewel tones & sparkle",
      location: "Main Lawn",
      subSchedule: "Ring Exchange – 7:00 pm onwards | Dinner – 8:00 pm onwards",
    },
    {
      title: "Haldi",
      date: "2027-02-21",
      time: "11:00",
      description:
        "Join us for a bright and joyful haldi morning filled with turmeric, sunshine and smiles",
      outfit: "Yellow & white",
      location: "Poolside",
      subSchedule: "",
    },
    {
      title: "Shubh Vivah",
      date: "2027-02-21",
      time: "19:00",
      description: "Join us for a lovely wedding ceremony as we celebrate the union of two hearts",
      outfit: "Royal pastels",
      location: "Main Lawn",
      subSchedule: "Barat – 7:00 pm onwards | Dinner – 8:00 pm onwards",
    },
  ],
};

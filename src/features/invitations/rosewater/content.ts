import type { BloomInvitation } from "../bloom/content";

export const rosewaterDesign = {
  id: "rosewater-folio",
  title: "Rosewater Folio",
  guest: "/i/rosewater-folio",
  editor: "/designs/rosewater-folio/customize",
  images: "/images/invitation-templates/rosewater-folio",
} as const;

export const rosewaterSample: BloomInvitation = {
  names: ["Avni", "Kabir"],
  weddingDate: "2027-03-07",
  venue: "Sunder Nursery",
  address: "Bharat Scouts and Guides Marg, Nizamuddin, New Delhi",
  mapUrl: "",
  hostPhone: "",
  galleryUrl: "",
  family: {
    hosts: "Mira and Sanjay Mehta, and Leela and Vikram Rao",
    blessings: ["Asha and Prakash Mehta", "Anjali and Raman Rao"],
  },
  events: [
    {
      title: "Mehendi",
      date: "2027-03-06",
      time: "11:30",
      description: "A long garden lunch with henna, conversation and music.",
      outfit: "Sage, olive and fresh greens",
    },
    {
      title: "Sangeet",
      date: "2027-03-06",
      time: "19:00",
      description: "An evening of family performances, dinner and dancing.",
      outfit: "Ink blue, plum and warm metallics",
    },
    {
      title: "Haldi",
      date: "2027-03-07",
      time: "10:00",
      description: "Join us for turmeric and flower showers in the morning sun.",
      outfit: "Butter yellow, saffron and ivory",
    },
    {
      title: "Wedding ceremony",
      date: "2027-03-07",
      time: "17:30",
      description: "The pheras will begin at sunset, followed by dinner in the garden.",
      outfit: "Rose, burgundy and antique gold",
    },
  ],
};

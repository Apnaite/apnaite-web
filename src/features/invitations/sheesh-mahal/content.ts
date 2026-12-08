import type { BloomInvitation } from "../bloom/content";

export const sheeshMahalDesign = {
  id: "sheesh-mahal",
  title: "Sheesh Mahal",
  guest: "/i/sheesh-mahal",
  editor: "/designs/sheesh-mahal/customize",
  images: "/images/invitation-templates/sheesh-mahal",
} as const;

export const sheeshMahalSample: BloomInvitation = {
  names: ["Tanya", "Vikram"],
  weddingDate: "2027-02-14",
  venue: "The Haveli, Lake Pichola",
  address: "Gangaur Ghat Road, Udaipur, Rajasthan",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Lake+Pichola+Udaipur",
  hostPhone: "",
  family: {
    hosts: "The Sharma family, Indore | The Mehra family, Lucknow",
    fullNames: ["Tanya Sharma", "Vikram Mehra"],
    blessings: [
      "Late Smt. Kamla Devi & Shri Ram Prasad Sharma",
      "Smt. Shanti & Shri Om Prakash Mehra",
    ],
  },
  events: [
    {
      title: "Mehendi",
      date: "2027-02-12",
      time: "17:00",
      location: "The garden terrace",
      description: "",
      outfit: "Greens and soft pinks",
    },
    {
      title: "Sangeet",
      date: "2027-02-13",
      time: "19:30",
      location: "The darbar hall",
      description: "",
      outfit: "Jewel tones and sparkle",
    },
    {
      title: "Wedding",
      date: "2027-02-14",
      time: "19:00",
      location: "By the lake, with dinner after the pheras",
      description: "",
      outfit: "Traditional Indian, in any colour you love",
    },
  ],
};

import type { BloomInvitation } from "../bloom/content";

export const shubhVivahDesign = {
  id: "shubh-vivah",
  title: "Shubh Vivah",
  guest: "/i/shubh-vivah",
  editor: "/designs/shubh-vivah/customize",
} as const;

export const shubhVivahSample: BloomInvitation = {
  names: ["Arjun", "Meera"],
  weddingDate: "2027-02-13",
  venue: "The Grand Lawn",
  address: "Chhatarpur, New Delhi",
  mapUrl: "",
  hostPhone: "",
  family: {
    hosts: "The Malhotra & Iyer families",
    blessings: ["", ""],
  },
  events: [
    {
      title: "Haldi",
      outfit: "Sunshine yellow · easy, festive attire",
      location: "Malhotra Residence, Vasant Vihar, New Delhi",
      date: "2027-02-12",
      time: "10:00",
      description: "",
    },
    {
      title: "Mehendi & Sangeet",
      outfit: "Garden colours · dancing shoes encouraged",
      date: "2027-02-12",
      time: "19:00",
      description: "",
    },
    {
      title: "Wedding (Pheras)",
      outfit: "Indian formal · jewel tones and heirlooms",
      date: "2027-02-13",
      time: "20:00",
      description: "",
    },
    {
      title: "Reception",
      outfit: "Black tie or your favourite festive look",
      location: "Hotel Lotus Ballroom, Aerocity, New Delhi",
      date: "2027-02-14",
      time: "19:30",
      description: "",
    },
  ],
};

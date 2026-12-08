export type GuestInvitation = {
  name: string;
  occasion: string;
  hostLine: string;
  title: string;
  date: string;
  city: string;
  image: string;
  scheduleTitle: string;
  events: readonly {
    name: string;
    time: string;
    place: string;
    count: number;
    day?: string;
    attire?: { label: string; swatch: string };
  }[];
  closingImage?: string;
  scheduleImage?: string;
};

const galleryAssets = "/images/invitation-gallery";

export const weddingInvitation: GuestInvitation = {
  name: "Wedding House",
  occasion: "Wedding weekend",
  hostLine: "Together with our families",
  title: "Ananya & Rohan",
  date: "19–20 December · Jaipur",
  city: "Jaipur",
  image: "/images/landing/gate.webp",
  scheduleTitle: "The wedding weekend",
  scheduleImage: "/images/landing/mandap.webp",
  closingImage: "/images/landing/courtyard.webp",
  events: [
    {
      name: "Mehendi",
      day: "19 Dec",
      time: "3:00 pm",
      place: "Garden courtyard",
      count: 81,
      attire: { label: "Garden greens", swatch: `${galleryAssets}/garden-greens.svg` },
    },
    {
      name: "Sangeet",
      day: "19 Dec",
      time: "7:30 pm",
      place: "Lantern terrace",
      count: 57,
      attire: { label: "Jewel tones", swatch: `${galleryAssets}/jewel-tones.svg` },
    },
    {
      name: "Shubh Vivah",
      day: "20 Dec",
      time: "5:00 pm",
      place: "Main courtyard",
      count: 72,
      attire: { label: "Ivory & gold", swatch: `${galleryAssets}/ivory-gold.svg` },
    },
  ],
};

export const otherInvitations: readonly GuestInvitation[] = [
  {
    name: "Afterglow",
    occasion: "Reception",
    hostLine: "The wedding reception of",
    title: "Riya & Dev",
    date: "Saturday, 12 February · Udaipur",
    city: "Udaipur",
    image: "/images/landing/courtyard.webp",
    scheduleTitle: "The plan",
    events: [
      { name: "Welcome drinks", time: "6:30 pm", place: "The terrace", count: 38 },
      { name: "Dinner & dancing", time: "7:30 pm", place: "The courtyard", count: 56 },
    ],
  },
  {
    name: "Marigold Morning",
    occasion: "Haldi",
    hostLine: "Join us for",
    title: "Neha’s Haldi",
    date: "Sunday, 24 January · Jaipur",
    city: "Jaipur",
    image: `${galleryAssets}/haldi.png`,
    scheduleTitle: "The plan",
    events: [
      { name: "Haldi ceremony", time: "10:30 am", place: "The garden courtyard", count: 25 },
      { name: "Lunch with family", time: "12:00 pm", place: "The veranda", count: 28 },
    ],
  },
  {
    name: "Cake & Candles",
    occasion: "Birthday",
    hostLine: "A birthday toast",
    title: "Mira turns 21",
    date: "Friday, 12 March · Bengaluru",
    city: "Bengaluru",
    image: `${galleryAssets}/birthday.png`,
    scheduleTitle: "The plan",
    events: [
      { name: "Drinks & dinner", time: "7:00 pm", place: "The garden table", count: 16 },
      { name: "Cake & candles", time: "8:30 pm", place: "The courtyard", count: 18 },
    ],
  },
];

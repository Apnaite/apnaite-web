/**
 * All homepage text and sample data. Edit words here; the components only handle layout.
 * Source: "Apnaite-Wedding-Landing" design (The Wedding House / Under the Lights).
 */
import { gateFx } from "./components/arrival/atmosphere/photo-fx";
import type { ArrivalScene } from "./components/arrival/types";

export const sections = {
  howItWorks: "how-it-works",
  invitations: "invitations",
} as const;

/* ------------------------------------------------------------ Hero scenes */

/** Scroll scene: a carved gate swings open and the camera walks into the courtyard. */
export const weddingHouseScene: ArrivalScene = {
  id: "wedding-house",
  approach: { src: "/images/landing/gate.webp", width: 1536, height: 1024, fx: gateFx },
  interior: { src: "/images/landing/courtyard.webp", width: 1536, height: 1024 },
  gate: {
    left: "/images/landing/gate-leaf-left.webp",
    right: "/images/landing/gate-leaf-right.webp",
  },
  heading: { lead: "Create your invitation", highlight: "for every occasion." },
  description:
    "Design your invitation, send it to your people, and plan every function in one place.",
  createInvitation: "Create invitation",
  arrival: {
    title: "Make it yours.",
    description:
      "Add your names, wedding date, venue and functions. Preview what your guests will see.",
    createInvitation: "Create invitation",
  },
  prompts: { end: "Explore invitation designs" },
};

/** Alternative scroll scene: from under the lights to the mandap. Swap it in on the homepage. */
export const underTheLightsScene: ArrivalScene = {
  id: "under-the-lights",
  approach: { src: "/images/landing/canopy.webp", width: 1536, height: 1024 },
  interior: { src: "/images/landing/mandap.webp", width: 1536, height: 1024 },
  heading: { lead: "The people make", highlight: "the party." },
  description:
    "Design your invitation, send it to your people, and plan every function in one place.",
  arrival: {
    label: "Ananya & Rohan · Jaipur",
    title: "A place for everyone.",
    description:
      "Give guests one invite for the whole celebration and know who’s coming to each function.",
  },
  prompts: {
    start: "Enter the wedding",
    end: "Explore Apnaite",
  },
};

/* ----------------------------------------------------------- How it works */

export const howItWorks = {
  eyebrow: "How it works",
  title: "From invitation to",
  highlight: "RSVP",
  steps: [
    {
      art: "invite",
      title: "Personalize your invite",
      description: "Add names, venues and the schedule for each function.",
    },
    {
      art: "share",
      title: "Share on WhatsApp",
      description: "Send a private link to each household in the chats you already use.",
    },
    {
      art: "counts",
      title: "See who’s coming",
      description: "Families reply together. You get a headcount for each part of the celebration.",
    },
  ],
  /** Text inside the three small illustrations. */
  art: {
    invite: {
      date: "19–20 December · Jaipur",
      title: "Wedding Weekend",
      functions: "Welcome lunch · Wedding dinner",
    },
    share: {
      title: "You’re invited!",
      message: "See the weekend and reply for your family.",
      link: "apnaite.in/i/your-invite",
    },
    counts: {
      label: "Confirmed guests",
      rows: [
        { name: "Mehendi", count: 64 },
        { name: "Wedding ceremony", count: 89 },
      ],
    },
  },
} as const;

/* -------------------------------------------------------- See it in action */

export const sampleRsvp = {
  title: "Try the guest",
  highlight: "RSVP",
  description: "Reply for a family and see how the headcount updates for each function.",
  action: "Try a sample RSVP",
  preview: {
    label: "Sample event · Jaipur",
    title: "Wedding Weekend",
    counts: [
      { name: "Mehendi", before: 81, after: 84 },
      { name: "Wedding ceremony", after: 72 },
    ],
    note: "Two adults and one child joined the Mehendi.",
  },
};

/* ------------------------------------------------------- Invitation styles */

export const invitationStyles = {
  title: "An invitation worth opening.",
  description: "See the invitation, event details and RSVP your guests receive.",
  listHeading: "More celebrations",
};

export const invitationShowcase = {
  heading: { lead: "Wedding invitation", highlight: "designs" },
  formats: { animated: "Animated invitations", paper: "Two-page cards" },
  seeAll: "View all designs",
  // The last two wrap around to the left of Sheesh Mahal on first view.
  featured: [
    "sheesh-mahal",
    "ram-mandir",
    "mor-bagh",
    "khatu-shyam",
    "lotus-dawn",
    "mogra-tide",
    "shikara-lake",
    "shubh-vivah",
    "devalaya-temple",
    "palace-express",
    "jashn-noir",
    "rambagh-palace",
  ],
} as const;

export const invitationOccasions = {
  heading: { lead: "Invitations for", highlight: "every celebration" },
  options: [
    { id: "wedding", label: "Wedding", photo: "/images/landing/mandap.webp" },
    { id: "mehendi", label: "Mehendi", photo: "/images/showcase/mehendi.webp" },
    { id: "haldi", label: "Haldi", photo: "/images/showcase/haldi.webp" },
    { id: "sangeet", label: "Sangeet", photo: "/images/showcase/sangeet.webp" },
    { id: "reception", label: "Reception", photo: "/images/showcase/reception.webp" },
    { id: "griha-pravesh", label: "Griha Pravesh", photo: "/images/showcase/griha-pravesh.webp" },
    { id: "birthday", label: "Birthday", photo: "/images/invitation-gallery/birthday.png" },
    {
      id: "family-gathering",
      label: "Family gathering",
      photo: "/images/occasions/family-gathering.webp",
    },
  ],
} as const;

export type InvitationOccasionId = (typeof invitationOccasions.options)[number]["id"];

// Replace this sample set with approved customer reviews before presenting it as feedback.
export const hostStories = {
  note: "Sample stories, for illustration.",
  title: "The guest",
  highlight: "book",
  items: [
    {
      names: "Ananya & Kabir",
      place: "Jaipur",
      occasion: "Wedding",
      quote: [
        "Papa played the palace entrance ",
        "three times",
        " before he remembered to send the invite to our family group.",
      ],
      artwork: "/images/invitation-templates/rosewater-folio/portrait-one.webp",
    },
    {
      names: "Meera Shah",
      place: "Ahmedabad",
      occasion: "Mehendi",
      quote: [
        "My cousins got the mehendi details and the rest of our guests saw just the wedding. I only had to make ",
        "one invitation",
        ".",
      ],
      artwork: "/images/showcase/mehendi.webp",
    },
    {
      names: "Ishaan & Tara",
      place: "Pune",
      occasion: "Housewarming",
      quote: [
        "Mum wanted a traditional card for ",
        "our first home",
        ". The little temple doors opening on her phone won her over.",
      ],
      artwork: "/images/occasions/family-gathering.webp",
    },
  ],
} as const;

/* ------------------------------------------------------------------ FAQ */

export const faq = {
  title: "Good to",
  highlight: "know.",
  items: [
    {
      question: "Do guests need an account?",
      answer:
        "Guests reply directly from the private invitation link you share with their household.",
    },
    {
      question: "Can I send one invite for several functions?",
      answer:
        "Yes. Add each function to the invitation so guests can reply separately for the mehendi, sangeet, ceremony and any other gatherings.",
    },
    {
      question: "How do family RSVPs work?",
      answer:
        "One person replies for the household and enters the number of adults and children attending. The headcounts update for the functions they select.",
    },
  ],
};

/* ------------------------------------------------------------- Closing */

export const planPanel = {
  title: "Start with an",
  highlight: "invitation.",
  action: "Explore designs",
  description: "Personalise a sample design and see what your guests would receive.",
};

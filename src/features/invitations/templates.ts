/**
 * Invitation designs. Sample data until the backend exists.
 *
 * `art.title` uses a tiny markup: "\n" starts a new line, *text* is set in italics.
 */
export type InvitationTemplateId = "wedding" | "birthday" | "reunion";

export type InvitationTemplate = {
  id: InvitationTemplateId;
  name: string;
  /** Shown in the "Occasion" dropdown. */
  occasion: string;
  description: string;
  /** What the little invitation card in the gallery says. */
  art: { overline: string; title: string; date: string };
  /** What the sample invitation in the preview dialog says. */
  sample: {
    category: string;
    title: string;
    date: string;
    /** Two functions guests can reply for, with the host's headcount before the reply. */
    functions: [{ name: string; count: number }, { name: string; count: number }];
  };
};

export const invitationTemplates: InvitationTemplate[] = [
  {
    id: "wedding",
    name: "Wedding Weekend",
    occasion: "Wedding",
    description: "For a celebration across several functions",
    art: {
      overline: "Together with our families",
      title: "Ananya\n*&* Rohan",
      date: "19–20 Dec · Jaipur",
    },
    sample: {
      category: "Wedding weekend",
      title: "Ananya & Rohan",
      date: "19–20 December · Jaipur",
      functions: [
        { name: "Mehendi", count: 81 },
        { name: "Wedding ceremony", count: 72 },
      ],
    },
  },
  {
    id: "birthday",
    name: "Birthday",
    occasion: "Birthday",
    description: "Playful type and a pop of citrus",
    art: { overline: "A birthday party", title: "Ira turns\n*eight!*", date: "24 Jan · 1 PM" },
    sample: {
      category: "Birthday party",
      title: "Ira turns eight!",
      date: "24 January · 1:00 pm",
      functions: [
        { name: "Birthday lunch", count: 18 },
        { name: "Cake & games", count: 16 },
      ],
    },
  },
  {
    id: "reunion",
    name: "Family Reunion",
    occasion: "Family reunion",
    description: "Warm paper and a quiet botanical frame",
    art: {
      overline: "The Mehta family",
      title: "All of us,\n*together.*",
      date: "7 Feb · 12:30 PM",
    },
    sample: {
      category: "Family reunion",
      title: "All of us, together.",
      date: "7 February · 12:30 pm",
      functions: [
        { name: "Family lunch", count: 42 },
        { name: "Evening get-together", count: 34 },
      ],
    },
  },
];

export const getInvitationTemplate = (id: InvitationTemplateId) =>
  invitationTemplates.find((template) => template.id === id) ?? invitationTemplates[0];

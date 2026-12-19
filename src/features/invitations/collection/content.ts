import { invitationTemplates, type InvitationTemplate } from "../gallery/content";
import { cardDesigns, type CardDesign } from "../two-page/content";

export type Item =
  { kind: "animated"; design: InvitationTemplate } | { kind: "paper"; design: CardDesign };

export type Format = "all" | "animated" | "paper";

export type Lane = { id: string; title: string; items: Item[] };

/** Animated designs grouped by where the celebration feels like it takes place. */
const settings: { id: string; title: string; designs: string[] }[] = [
  {
    id: "palaces",
    title: "Palaces & havelis",
    designs: [
      "lotus-dawn",
      "pink-city-post",
      "gulmohar-house",
      "rambagh-palace",
      "rang-rez",
      "palace-express",
      "patang-sky",
    ],
  },
  {
    id: "tradition",
    title: "Temples & tradition",
    designs: [
      "lakshmi-ashirwad",
      "kedar-yatra",
      "vrindavan-jhula",
      "khatu-shyam",
      "ram-mandir",
      "kesar-baraat",
      "devalaya-temple",
      "malabar-gold",
      "shubh-vivah",
      "champaa-temple",
      "rangoli-aangan",
    ],
  },
  {
    id: "night",
    title: "After dark",
    designs: [
      "jashn-noir",
      "sheesh-mahal",
      "deep-ganga",
      "chand-bagh",
      "vinyl-vows",
      "fort-of-stars",
      "akash-deep",
    ],
  },
  {
    id: "gardens",
    title: "Gardens in bloom",
    designs: ["mor-bagh", "gulab-silk", "bloom-and-brass", "rosewater-folio"],
  },
  {
    id: "far",
    title: "By the water, up the hills",
    designs: [
      "shikara-lake",
      "blue-hour",
      "mogra-tide",
      "nilgiri-mist",
      "konkan-tide",
      "cedar-snow",
    ],
  },
];

function buildLanes(): Lane[] {
  const animated = new Map(invitationTemplates.map((design) => [design.id as string, design]));
  const lanes: Lane[] = settings.map(({ designs, ...lane }) => ({
    ...lane,
    items: designs.flatMap((id) => {
      const design = animated.get(id);
      if (!design) return [];
      animated.delete(id);
      return [{ kind: "animated" as const, design }];
    }),
  }));
  // New designs appear here until they are given a setting above.
  lanes.push({
    id: "different",
    title: "Something different",
    items: [...animated.values()].map((design) => ({ kind: "animated", design })),
  });
  lanes.push({
    id: "paper",
    title: "Two-page cards",
    items: cardDesigns.map((design) => ({ kind: "paper", design })),
  });
  return lanes.filter(({ items }) => items.length > 0);
}

export const lanes = buildLanes();

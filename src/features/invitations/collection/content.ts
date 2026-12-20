import { art, duration, films, timeline } from "@/features/films/story";
import type { CatalogueTemplate } from "@/features/templates/catalogue";
import { invitationTemplates, type InvitationTemplate } from "../gallery/content";
import { cardDesigns, type CardDesign } from "../two-page/content";

const videoItems = films.map((film) => {
  const seconds = Math.round(duration(timeline(film, film.sample)));
  return {
    kind: "video" as const,
    design: {
      id: film.slug,
      title: film.name,
      description: film.description,
      style: "Wedding film",
      editor: "/invitations/videos?film=" + encodeURIComponent(film.slug),
      poster: art(film, 1),
      video: "/films/" + film.slug + ".mp4",
      duration: Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"),
    },
  };
});

type LocalItem =
  | (typeof videoItems)[number]
  | { kind: "animated"; design: InvitationTemplate }
  | { kind: "paper"; design: CardDesign };

/** UUID for account data, slug for the local renderer and its assets. */
export type Item = LocalItem & { templateId: string; title: string };

export type Format = "all" | Item["kind"];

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

export function buildLanes(templates: CatalogueTemplate[]): Lane[] {
  const catalogue = new Map(templates.map((template) => [template.slug, template]));
  function enabled(item: LocalItem): Item[] {
    const template = catalogue.get(item.design.id);
    const format = { video: "VIDEO", animated: "ANIMATED", paper: "TWO_PAGE" }[item.kind];
    if (!template || template.format !== format) return [];
    return [{ ...item, templateId: template.id, title: template.title }];
  }

  const animated = new Map(invitationTemplates.map((design) => [design.id as string, design]));
  const lanes: Lane[] = settings.map(({ designs, ...lane }) => ({
    ...lane,
    items: designs.flatMap((id) => {
      const design = animated.get(id);
      if (!design) return [];
      animated.delete(id);
      return enabled({ kind: "animated", design });
    }),
  }));
  // New designs appear here until they are given a setting above.
  lanes.push({
    id: "different",
    title: "Something different",
    items: [...animated.values()].flatMap((design) => enabled({ kind: "animated", design })),
  });
  lanes.push({
    id: "paper",
    title: "Two-page cards",
    items: cardDesigns.flatMap((design) => enabled({ kind: "paper", design })),
  });
  lanes.unshift({ id: "video", title: "Video invitations", items: videoItems.flatMap(enabled) });
  return lanes.filter(({ items }) => items.length > 0);
}

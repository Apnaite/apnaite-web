import type { Item, Lane } from "./content";

const firstCovers: string[] = [
  "ram-mandir",
  "sheesh-mahal",
  "shikara-lake",
  "mor-bagh",
  "rambagh-palace",
  "kashti",
  "neel",
  "bloom-and-brass",
];

const temples = new Set([
  "ram-mandir",
  "lakshmi-ashirwad",
  "kedar-yatra",
  "vrindavan-jhula",
  "khatu-shyam",
  "devalaya-temple",
  "champaa-temple",
]);

// The original collections are broader than the filters. A palace can also be a night design.
const themes = [
  {
    id: "palaces",
    title: "Palaces",
    matches: (lane, slug) => lane === "palaces" || slug === "sheesh-mahal",
  },
  { id: "temples", title: "Temples", matches: (_, slug) => temples.has(slug) },
  { id: "floral", title: "Floral", matches: (lane) => lane === "gardens" },
  { id: "water", title: "By the water", matches: (lane, slug) => lane === "far" && !isHills(slug) },
  { id: "night", title: "After dark", matches: (lane) => lane === "night" },
  { id: "jaipur", title: "Jaipur", matches: (lane) => lane === "jaipur" },
  {
    id: "tradition",
    title: "Tradition",
    matches: (lane, slug) => lane === "tradition" && !temples.has(slug),
  },
  { id: "hills", title: "In the hills", matches: (_, slug) => isHills(slug) },
] satisfies { id: string; title: string; matches: (lane: string, slug: string) => boolean }[];

function isHills(slug: string) {
  return slug === "nilgiri-mist" || slug === "cedar-snow";
}

/** Work from the live catalogue. Sorting and filtering must not change the shared homepage lanes. */
export function catalogueGrid(lanes: Lane[]) {
  const items = lanes.flatMap((lane) => lane.items);
  const animated: Item[] = items.filter((item) => item.kind === "animated");
  const priority = (item: Item) => {
    const index = firstCovers.indexOf(item.design.id);
    return index < 0 ? firstCovers.length : index;
  };
  animated.sort(
    (a, b) => priority(a) - priority(b) || a.design.id.localeCompare(b.design.id, "en"),
  );
  const byFormat: Record<Item["kind"], Item[]> = {
    animated,
    video: items.filter((item) => item.kind === "video"),
    paper: items.filter((item) => item.kind === "paper"),
  };

  const laneByItem = new Map(
    lanes.flatMap((lane) => lane.items.map((item) => [item, lane] as const)),
  );
  const groups = themes
    .map(({ id, title, matches }) => ({
      id,
      title,
      items: animated.filter((item) => matches(laneByItem.get(item)!.id, item.design.id)),
    }))
    .filter((group) => group.items.length);
  const searchText = new Map(
    items.map((item) => {
      const style = item.kind === "paper" ? item.design.occasion : item.design.style;
      const tags = groups.filter((group) => group.items.includes(item)).map((group) => group.title);
      return [
        item,
        [item.title, style, item.design.description, laneByItem.get(item)!.title, ...tags]
          .join(" ")
          .toLowerCase(),
      ];
    }),
  );

  return { items, byFormat, groups, searchText };
}

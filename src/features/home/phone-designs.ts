import type { CatalogueTemplate } from "@/features/templates/catalogue";
import { buildLanes, type Item } from "@/features/invitations/collection/content";

import { phoneHome } from "./content";

export type PhoneFormat = "all" | Item["kind"];
export type PhoneGallery = { format: PhoneFormat; items: Item[] }[];
export type PhonePick = { id: string; title: string; poster: string };

const perFormat = 6;

/** The chosen designs first, then others until there are `count`. Switched-off designs are skipped. */
function choose(items: Item[], ids: readonly string[], count: number) {
  const chosen = ids.flatMap((id) => items.filter((item) => item.design.id === id));
  return [...new Set([...chosen, ...items])].slice(0, count);
}

/** Designs for the phone homepage: three for the first screen, and a few of each format. */
export function phoneDesigns(templates: CatalogueTemplate[]) {
  const items = buildLanes(templates).flatMap((lane) => lane.items);

  const picks = choose(
    items.filter((item) => item.kind === "animated"),
    phoneHome.picks,
    3,
  ).flatMap(({ kind, design, title }): PhonePick[] =>
    kind === "paper" ? [] : [{ id: design.id, title, poster: design.poster }],
  );

  const formats = Object.keys(phoneHome.formats) as PhoneFormat[];
  const gallery: PhoneGallery = formats
    .map((format) => ({
      format,
      items: choose(
        items.filter((item) => format === "all" || item.kind === format),
        phoneHome.featured,
        perFormat,
      ),
    }))
    .filter((group) => group.items.length > 0);

  return { picks, gallery };
}

export type CatalogueTemplate = {
  id: string;
  slug: string;
  title: string;
  format: "ANIMATED" | "TWO_PAGE" | "VIDEO";
};

/** Match the deployed renderers to the enabled rows, keeping the curated display order. */
export function enabledDesigns<T extends { id: string; title: string }>(
  designs: readonly T[],
  templates: readonly CatalogueTemplate[],
  format: CatalogueTemplate["format"],
) {
  const bySlug = new Map(
    templates.filter((row) => row.format === format).map((row) => [row.slug, row]),
  );
  return designs.flatMap((design) => {
    const row = bySlug.get(design.id);
    return row ? [{ ...design, title: row.title }] : [];
  });
}

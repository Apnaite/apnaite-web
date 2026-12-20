import { connection } from "next/server";
import { cache } from "react";
import { notFound } from "next/navigation";

import { isAudioUrl, type CatalogueTemplate } from "./catalogue";

const origin = new URL(process.env.APNAITE_API_ORIGIN ?? "http://127.0.0.1:3001").origin;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** Per-request only. A disabled template must disappear without a frontend rebuild. */
export const getCatalogue = cache(async (): Promise<CatalogueTemplate[] | null> => {
  await connection();
  try {
    const response = await fetch(origin + "/api/templates", {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const rows: CatalogueTemplate[] = await response.json();
    if (
      !Array.isArray(rows) ||
      rows.some(
        (row) =>
          !row ||
          !uuid.test(row.id) ||
          typeof row.slug !== "string" ||
          typeof row.title !== "string" ||
          [row.likeCount, row.starterLikes].some(
            (n) => n !== undefined && (!Number.isSafeInteger(n) || n < 0),
          ) ||
          (row.audioTracks !== undefined &&
            (!Array.isArray(row.audioTracks) ||
              row.audioTracks.some(
                (track) =>
                  !track ||
                  !uuid.test(track.id) ||
                  !isAudioUrl(track.url) ||
                  typeof track.title !== "string" ||
                  typeof track.slug !== "string" ||
                  !Number.isInteger(track.durationSeconds) ||
                  track.durationSeconds <= 0 ||
                  typeof track.isDefault !== "boolean" ||
                  typeof track.isVisible !== "boolean",
              ))),
      )
    ) {
      throw new Error("Invalid template catalogue");
    }
    return rows.map(({ id, slug, title, format, audioTracks, likeCount, starterLikes }) => ({
      likeCount,
      starterLikes,
      id,
      slug,
      title,
      format,
      audioTracks,
    }));
  } catch (error) {
    console.error("Unable to load the invitation catalogue", error);
    return null;
  }
});

export async function requireTemplate(slug: string, format: CatalogueTemplate["format"]) {
  const templates = await getCatalogue();
  if (!templates) throw new Error("Could not load the invitation designs. Please try again.");
  const template = templates.find((row) => row.slug === slug && row.format === format);
  if (!template) notFound();
  return template;
}

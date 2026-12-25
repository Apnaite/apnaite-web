export type AudioTrack = {
  id: string;
  slug: string;
  title: string;
  url: string;
  durationSeconds: number;
  isDefault: boolean;
  isVisible: boolean;
};

export function isAudioUrl(url: unknown): url is string {
  return (
    typeof url === "string" && /^\/(music|films)\/[a-z0-9]+(?:-[a-z0-9]+)*\.(mp3|m4a)$/.test(url)
  );
}

// The corresponding artist, source and licence notices ship with these recordings.
export function hasMusicCredits(track: Pick<AudioTrack, "url">) {
  return [
    "/music/aaj-se.mp3",
    "/music/tu.mp3",
    "/music/shayar-reimagined-v1.mp3",
    "/music/naraina.mp3",
    "/music/bombay-summer.mp3",
  ].includes(track.url);
}

// A published but retired choice may also be supplied to its owner, for playback only.
export function availableAudio(tracks: AudioTrack[]): AudioTrack[] {
  return tracks
    .filter((track) => (track.isDefault || track.isVisible) && isAudioUrl(track.url))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export type CatalogueTemplate = {
  id: string;
  slug: string;
  title: string;
  audioTracks?: AudioTrack[];
  likeCount?: number;
  starterLikes?: number;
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
    return row ? [{ ...design, title: row.title, templateId: row.id }] : [];
  });
}

export const weddingTracks = {
  sangeet: "Sangeet · 0:10",
  mangalam: "Mangalam · 0:09",
  shahi: "Shahi · 0:14",
  sukoon: "Sukoon · 0:26",
  rajwada: "Rajwada · 0:10",
  "ganesh-vandana": "Ganesh Ji · 0:22",
  chettinad: "Chettinad · 1:27",
};

export const calmTracks = {
  chandni: "Chandni · 0:53",
  mogra: "Mogra · 0:49",
  baarish: "Baarish · 0:58",
  kinara: "Kinara · 0:51",
  prabhat: "Prabhat · 1:04",
};

export const tracks = { ...weddingTracks, ...calmTracks };
export type Track = keyof typeof tracks;
export type MusicChoice = Track | "none";

// Missing means the design default, including invitations created before the picker.
export function readMusic(value: unknown): MusicChoice | undefined {
  if (value === "none") return value;
  if (typeof value === "string" && Object.hasOwn(tracks, value)) return value as Track;
  return undefined;
}

// Palace and night scenes use Chandni, also the fallback for new designs.
const music: Partial<Record<string, keyof typeof calmTracks>> = {
  "bloom-and-brass": "mogra",
  "rosewater-folio": "mogra",
  "mor-bagh": "mogra",
  "gulab-silk": "mogra",
  "kesar-baraat": "mogra",
  "shubh-vivah": "mogra",
  "pink-city-post": "mogra",
  "rang-rez": "mogra",
  "rangoli-aangan": "mogra",
  "patang-sky": "mogra",
  "lotus-dawn": "mogra",
  "blue-hour": "baarish",
  "cedar-snow": "baarish",
  "nilgiri-mist": "baarish",
  "shikara-lake": "baarish",
  "mogra-tide": "kinara",
  "konkan-tide": "kinara",
  "malabar-gold": "kinara",
  "lakshmi-ashirwad": "prabhat",
  "kedar-yatra": "prabhat",
  "vrindavan-jhula": "prabhat",
  "khatu-shyam": "prabhat",
  "ram-mandir": "prabhat",
  "devalaya-temple": "prabhat",
  "champaa-temple": "prabhat",
  "deep-ganga": "prabhat",
};

export function defaultTrack(design: string): Track {
  return music[design] ?? "chandni";
}

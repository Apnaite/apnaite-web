import { findJaipur } from "../jaipur/content";
import type { AudioTrack } from "@/features/templates/catalogue";

// Backward compatibility for pre-catalogue API responses and old fragment links only.
const weddingTracks = {
  sangeet: "Sangeet · 0:10",
  mangalam: "Mangalam · 0:09",
  shahi: "Shahi · 0:14",
  sukoon: "Sukoon · 0:26",
  rajwada: "Rajwada · 0:10",
  "ganesh-vandana": "Ganesh Ji · 0:22",
  chettinad: "Chettinad · 1:27",
};

const calmTracks = {
  chandni: "Chandni · 0:53",
  mogra: "Mogra · 0:49",
  baarish: "Baarish · 0:58",
  kinara: "Kinara · 0:51",
  prabhat: "Prabhat · 1:04",
};

const tracks = { ...weddingTracks, ...calmTracks };
type Track = keyof typeof tracks;
export type MusicChoice = string;

// Missing means the design default, including invitations created before the picker.
export function readMusic(value: unknown): MusicChoice | undefined {
  // Values from drafts and links are opaque keys, never media URLs.
  if (typeof value === "string" && value.length <= 96 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value))
    return value;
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

function defaultTrack(design: string): Track {
  return music[design] ?? "chandni";
}

const signatureMusic = {
  kashti: "Kashti · 1:12",
  qatra: "Qatra · 0:48",
  aks: "Aks · 0:50",
};

export function legacyAudio(design: string): AudioTrack[] {
  const featured =
    design === "kashti" || design === "qatra" ? design : findJaipur(design) ? "aks" : undefined;
  const recommended = featured ?? defaultTrack(design);
  const available = featured
    ? {
        [featured]: signatureMusic[featured],
        chandni: calmTracks.chandni,
        mogra: calmTracks.mogra,
      }
    : tracks;
  return Object.entries(available).map(([slug, label]) => {
    const [title, time] = label.split(" · ");
    const [minutes, seconds] = time.split(":").map(Number);
    return {
      id: slug,
      slug,
      title,
      url: "/music/" + slug + ".mp3",
      durationSeconds: minutes * 60 + seconds,
      isDefault: slug === recommended,
      isVisible: true,
    };
  });
}

import { availableAudio, type AudioTrack } from "@/features/templates/catalogue";

import { collection, type MotionId } from "./motion/collection";

export type FilmTrack = Pick<AudioTrack, "slug" | "title" | "url" | "isDefault">;

export function filmTracks(film: Film, assigned?: AudioTrack[]): FilmTrack[] {
  if (assigned !== undefined) {
    return availableAudio(assigned).filter(
      (track) => track.slug !== "silent" && track.slug !== "custom",
    );
  }
  if (film.motion)
    return [
      { slug: film.slug, title: film.name, url: "/films/" + film.slug + ".mp3", isDefault: true },
      { slug: "diya", title: "Diya", url: "/films/diya.m4a", isDefault: false },
      { slug: "lagoon", title: "Lagoon", url: "/films/lagoon.m4a", isDefault: false },
    ];
  // Older catalogues omit the field. An explicit empty assignment must stay silent.
  return [
    { slug: "judijodi", title: "Judi Jodi · Ramayana", url: "/music/judijodi.m4a" },
    { slug: "diya", title: "Palace lights", url: "/films/diya.m4a" },
    { slug: "lagoon", title: "On the water", url: "/films/lagoon.m4a" },
  ]
    .filter((track) => track.slug !== "judijodi" || film.clips)
    .map((track) => ({ ...track, isDefault: track.slug === film.sample.music }));
}
export const fonts = {
  FilmSerif: "rambagh-palace/cormorant-garamond",
  FilmItalic: "rambagh-palace/cormorant-garamond-italic",
  FilmScript: "sheesh-mahal/corinthia",
  FilmCinzel: "rambagh-palace/cinzel-decorative",
};
export type Shot = {
  title: string;
  seconds: number;
  kind: "intro" | "names" | "event" | "place" | "parents" | "end";
  optional?: boolean;
};
export type EventInfo = {
  date: string;
  time: string;
  venue: string;
  same: boolean;
};
export type Draft = {
  first: string;
  second: string;
  welcome: string;
  closing: string;
  parents?: string;
  city?: string;
  occasion?: string;
  music: string;
  omitted: number[];
  events: Record<number, EventInfo>;
};
export type Film = {
  slug: string;
  clips?: number[];
  motion?: MotionId;
  portraitClips?: boolean;
  name: string;
  description: string;
  shots: Shot[];
  sample: Draft;
};
const opening: Shot[] = [
  { title: "Welcome", kind: "intro", seconds: 4 },
  { title: "Couple", kind: "names", seconds: 6 },
];
const ending: Shot = { title: "Finale", kind: "end", seconds: 4 };
const event = (title: string, seconds: number, optional = false): Shot => ({
  title,
  kind: "event",
  seconds,
  optional,
});
const details = (date: string, time: string, venue: string): EventInfo => ({
  date,
  time,
  venue,
  same: false,
});
const siyaRam: Film = {
  slug: "siya-ram",
  name: "Siya Ram",
  description: "A Ramayana wedding in Mithila",
  clips: [0, 1, 6, 7, 8, 2, 3, 9, 4, 10, 5],
  shots: [
    { title: "Welcome", kind: "intro", seconds: 4 },
    { title: "Couple", kind: "names", seconds: 5 },
    { title: "Family", kind: "parents", seconds: 5, optional: true },
    event("Mayra", 5, true),
    event("Mehendi", 5, true),
    event("Haldi", 5, true),
    event("Sangeet", 4, true),
    event("Baraat", 5, true),
    event("Wedding", 6),
    event("Reception", 5, true),
    ending,
  ],
  sample: {
    first: "Raghav",
    second: "Siya",
    welcome: "With the blessings of Shri Siya Ram",
    parents: "The Sharma & Verma families",
    closing: "We await your presence",
    music: "judijodi",
    omitted: [],
    events: {
      3: details("2027-11-19", "10:00", "Janaki Mahal, Jaipur"),
      4: details("2027-11-19", "16:30", "The Lotus Garden, Jaipur"),
      5: details("2027-11-20", "10:30", "Surya Courtyard, Jaipur"),
      6: details("2027-11-20", "19:00", "Sheesh Mahal, Jaipur"),
      7: details("2027-11-21", "16:30", "The Palace Gate, Jaipur"),
      8: details("2027-11-21", "18:00", "Mithila Bagh, Jaipur"),
      9: details("2027-11-21", "20:30", "The Royal Lawns, Jaipur"),
    },
  },
};

// Frame boundaries on the musical accents of the 53-second Judi Jodi recording.
const mithilaCuts = [0, 100, 212, 324, 452, 580, 692, 804, 932, 1060, 1172, 1272];
const mithila: Film = {
  ...siyaRam,
  slug: "siya-ram-mithila",
  name: "Mithila",
  description: "Siya Ram · A royal wedding",
  portraitClips: true,
  clips: siyaRam.shots.map((_, i) => i),
  shots: siyaRam.shots.map((shot, i) => ({
    ...shot,
    seconds: (mithilaCuts[i + 1] - mithilaCuts[i]) / 24,
  })),
};
// One continuous 24-second film. Its date and venue chapters edit the same event.
export const motionEvent = 2;
const motionFilms = (Object.keys(collection) as MotionId[]).map((slug): Film => {
  const {
    title,
    subtitle,
    first,
    second,
    occasion,
    city,
    venue,
    date,
    time,
    welcome,
    closing,
    cuts,
  } = collection[slug];
  const [names, when, where, end] = cuts;
  return {
    slug,
    motion: slug,
    name: title,
    description: subtitle,
    shots: [
      { title: "Welcome", kind: "intro", seconds: names },
      { title: "Couple", kind: "names", seconds: when - names },
      event("Date & time", where - when),
      { title: "Venue", kind: "place", seconds: end - where },
      { title: "Finale", kind: "end", seconds: 24 - end },
    ],
    sample: {
      first,
      second,
      occasion,
      city,
      welcome,
      closing,
      music: slug,
      omitted: [],
      events: { [motionEvent]: details(date, time, venue) },
    },
  };
});
export const films: Film[] = [
  ...motionFilms,
  mithila,
  siyaRam,
  {
    slug: "noor-bagh",
    name: "Noor Bagh",
    description: "A palace wedding in Udaipur",
    shots: [
      ...opening,
      event("Haldi", 6, true),
      event("Sangeet", 6, true),
      event("Wedding", 6),
      ending,
    ],
    sample: {
      first: "Aarav",
      second: "Meera",
      welcome: "With the blessings of our families",
      closing: "Join us under the stars",
      music: "diya",
      omitted: [],
      events: {
        2: details("2027-11-20", "10:30", "Marigold Court, Udaipur"),
        3: details("2027-11-20", "19:00", "Sheesh Mahal, Udaipur"),
        4: details("2027-11-21", "18:30", "Noor Bagh, Lake Pichola"),
      },
    },
  },
  {
    slug: "jasmine-tide",
    name: "Jasmine Tide",
    description: "A seaside celebration in Kerala",
    shots: [
      ...opening,
      event("Mehendi", 6, true),
      event("Wedding", 6),
      event("Reception", 6, true),
      ending,
    ],
    sample: {
      first: "Nila",
      second: "Arjun",
      welcome: "Two families, one celebration",
      closing: "With love, always",
      music: "lagoon",
      omitted: [],
      events: {
        2: details("2027-02-13", "16:00", "Jasmine House, Alleppey"),
        3: details("2027-02-14", "09:30", "Marari Beach, Kerala"),
        4: details("2027-02-14", "18:00", "The Palm Grove, Marari"),
      },
    },
  },
];
export function timeline(film: Film, draft: Draft) {
  let frame = 0;
  return film.shots.flatMap((shot, index) => {
    if (shot.optional && draft.omitted.includes(index)) return [];
    const scene = { ...shot, index, start: frame / 24 };
    frame += Math.round(shot.seconds * 24);
    return [scene];
  });
}
export type Timeline = ReturnType<typeof timeline>;
export function duration(line: Timeline) {
  const last = line[line.length - 1];
  return Math.round((last.start + last.seconds) * 24) / 24;
}
export function venue(film: Film, d: Draft, i: number) {
  const wedding = film.shots.findIndex((s) => s.kind === "event" && !s.optional);
  return d.events[d.events[i].same ? wedding : i]?.venue ?? "";
}
export const art = (film: Film, index: number) =>
  "/films/" + film.slug + "-" + (film.clips?.[index] ?? index) + ".webp";
export function validate(f: Film, d: Draft) {
  const ok = (s: string, n: number) => typeof s === "string" && s.trim() && s.length <= n;
  if (
    !d ||
    typeof d.music !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.music) ||
    !Array.isArray(d.omitted) ||
    !d.events ||
    d.omitted.some((i) => !Number.isInteger(i) || !f.shots[i]?.optional)
  )
    return "Check your draft.";
  if (f.motion && (!ok(d.occasion ?? "", 26) || !ok(d.city ?? "", 30)))
    return "Check the occasion in Couple and the city in Venue.";
  if (!ok(d.first, 22) || !ok(d.second, 22)) return "Add both names in Couple.";
  if (!ok(d.welcome, 48) || !ok(d.closing, 48)) return "Check the welcome and finale messages.";
  for (const s of timeline(f, d)) {
    if (s.kind === "parents" && !ok(d.parents ?? "", 48)) return "Add your family names.";
    if (s.kind !== "event") continue;
    const e = d.events[s.index];
    if (
      !e ||
      typeof e.date !== "string" ||
      typeof e.time !== "string" ||
      typeof e.same !== "boolean" ||
      !/^\d{4}-\d\d-\d\d$/.test(e.date) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time) ||
      !Number.isFinite(Date.parse(e.date)) ||
      new Date(e.date).toISOString().slice(0, 10) !== e.date ||
      (f.motion && e.same) ||
      !ok(venue(f, d, s.index), 58)
    )
      return "Complete the date, time and venue for " + s.title + ".";
  }
}

export const bloomDesign = {
  id: "bloom-and-brass",
  title: "Bloom & Brass",
  guest: "/i/bloom-and-brass",
  editor: "/designs/bloom-and-brass/customize",
  images: "/images/invitation-templates/bloom-and-brass",
} as const;

export interface BloomEvent {
  title: string;
  date: string;
  time: string;
  description: string;
  outfit?: string;
  location?: string;
  subSchedule?: string;
}

export interface BloomInvitation {
  names: [string, string];
  weddingDate: string;
  venue: string;
  address: string;
  mapUrl: string;
  hostPhone: string;
  galleryUrl?: string;
  family?: { hosts: string; blessings: [string, string]; fullNames?: [string, string] };
  events: BloomEvent[];
}

export const bloomSample: BloomInvitation = {
  names: ["Ira", "Dhruv"],
  weddingDate: "2027-02-21",
  venue: "The Champa Pavilion",
  address: "Jaipur, Rajasthan",
  mapUrl: "",
  hostPhone: "",
  galleryUrl: "",
  events: [
    {
      title: "Mehendi",
      date: "2027-02-20",
      time: "14:30",
      description: "Henna, chai, and a long afternoon together in the garden.",
      outfit: "Botanical greens and soft pinks",
    },
    {
      title: "Sangeet",
      date: "2027-02-20",
      time: "19:00",
      description: "Dinner by the water, followed by family performances and dancing.",
      outfit: "Jewel tones and evening wear",
    },
    {
      title: "Haldi",
      date: "2027-02-21",
      time: "10:30",
      description: "A sunlit morning of turmeric, flowers, and blessings.",
      outfit: "Marigold, butter yellow, and ivory",
    },
    {
      title: "Wedding ceremony",
      date: "2027-02-21",
      time: "17:30",
      description: "Join us for the pheras at sunset and dinner under the stars.",
      outfit: "Festive Indian attire",
    },
  ],
};

const MAX_PAYLOAD_LENGTH = 10_000;

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) return null;
  return value.trim();
}

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function cleanUrl(value: unknown, mapsOnly = false) {
  const text = cleanText(value, 256);
  if (!text) return text;

  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (mapsOnly) {
      const isMapsPath = /^\/maps(?:\/|$)/.test(url.pathname);
      const isMaps =
        url.hostname === "maps.app.goo.gl" ||
        url.hostname === "maps.google.com" ||
        (["google.com", "www.google.com", "goo.gl"].includes(url.hostname) && isMapsPath);
      if (!isMaps) return null;
    }
    return url.href.length <= 256 ? url.href : null;
  } catch {
    return null;
  }
}

export function validateBloomInvitation(value: unknown): BloomInvitation | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (!Array.isArray(input.names) || input.names.length !== 2 || !validDate(input.weddingDate))
    return null;
  const first = cleanText(input.names[0], 45);
  const second = cleanText(input.names[1], 45);
  const venue = cleanText(input.venue, 100);
  const address = cleanText(input.address, 180);
  const mapUrl = cleanUrl(input.mapUrl, true);
  const galleryUrl = cleanUrl(input.galleryUrl ?? "");
  const phone = cleanText(input.hostPhone, 28);
  if (
    !first ||
    !second ||
    !venue ||
    !address ||
    mapUrl === null ||
    galleryUrl === null ||
    phone === null
  )
    return null;
  if (!/^\+?[\d ()-]*$/.test(phone)) return null;
  const hostPhone = phone.replace(/\D/g, "");
  if (phone && !/^[1-9]\d{7,14}$/.test(hostPhone)) return null;

  if (!Array.isArray(input.events) || input.events.length < 1 || input.events.length > 6)
    return null;
  const events: BloomEvent[] = [];
  for (const event of input.events) {
    if (!event || typeof event !== "object") return null;
    const fields = event as Record<string, unknown>;
    const title = cleanText(fields.title, 64);
    const description = cleanText(fields.description, 140);
    const outfit = cleanText(fields.outfit ?? "", 80);
    const location = cleanText(fields.location ?? "", 100);
    const subSchedule = cleanText(fields.subSchedule ?? "", 140);
    const { date, time } = fields;
    if (
      !title ||
      description === null ||
      outfit === null ||
      location === null ||
      subSchedule === null ||
      !validDate(date) ||
      typeof time !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    )
      return null;
    events.push({
      title,
      date,
      time,
      description,
      outfit,
      ...(fields.location === undefined ? {} : { location }),
      ...(fields.subSchedule === undefined ? {} : { subSchedule }),
    });
  }
  events.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  let family: BloomInvitation["family"];
  if (input.family !== undefined) {
    if (!input.family || typeof input.family !== "object") return null;
    const fields = input.family as Record<string, unknown>;
    const hosts = cleanText(fields.hosts, 120);
    if (hosts === null || !Array.isArray(fields.blessings) || fields.blessings.length !== 2)
      return null;
    const firstBlessing = cleanText(fields.blessings[0], 85);
    const secondBlessing = cleanText(fields.blessings[1], 85);
    if (firstBlessing === null || secondBlessing === null) return null;
    family = { hosts, blessings: [firstBlessing, secondBlessing] };
    if (fields.fullNames !== undefined) {
      if (!Array.isArray(fields.fullNames) || fields.fullNames.length !== 2) return null;
      const firstFullName = cleanText(fields.fullNames[0], 85);
      const secondFullName = cleanText(fields.fullNames[1], 85);
      if (firstFullName === null || secondFullName === null) return null;
      family.fullNames = [firstFullName, secondFullName];
    }
  }

  return {
    names: [first, second],
    weddingDate: input.weddingDate,
    venue,
    address,
    mapUrl,
    hostPhone,
    galleryUrl,
    family,
    events,
  };
}

export function encodeBloomInvitation(invitation: BloomInvitation) {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, invitation }));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export function decodeBloomInvitation(payload: string): BloomInvitation | null {
  if (payload.length > MAX_PAYLOAD_LENGTH || !/^[A-Za-z0-9_-]+$/.test(payload)) return null;
  try {
    const binary = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (byte) => byte.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return parsed?.v === 1 ? validateBloomInvitation(parsed.invitation) : null;
  } catch {
    return null;
  }
}

export const bloomIllustrations = [
  {
    file: "procession.webp",
    caption: "The garden at first light",
    alt: "An illustrated wedding couple walking under a flowering champa tree at dawn",
  },
  {
    file: "salon.webp",
    caption: "The pavilion after dusk",
    alt: "An illustrated rose-coloured pavilion and candlelit pond at twilight",
  },
];

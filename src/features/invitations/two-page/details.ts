import { readMusic, type MusicChoice } from "../components/music";

export interface CardDetails {
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  note: string;
  whatsapp: string;
  music?: MusicChoice;
}

export const fieldLimits = { title: 56, venue: 85, address: 150, note: 160, whatsapp: 28 };

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function coverDate(date: string) {
  const day = new Date(date + "T00:00:00Z");
  return Number.isNaN(day.valueOf()) ? "" : shortDate.format(day);
}

function cleanText(value: unknown, max: number) {
  return typeof value === "string" && value.length <= max ? value.trim() : null;
}

export function normalizeWhatsApp(value: string) {
  if (!value.trim()) return "";
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d ()-]+$/.test(value.trim()) && /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** A real calendar date written yyyy-mm-dd. */
export function isCardDate(date: unknown): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000")) {
    return false;
  }
  const day = new Date(date + "T00:00:00Z");
  return !Number.isNaN(day.valueOf()) && day.toISOString().slice(0, 10) === date;
}

/** A 24-hour time written hh:mm. */
export function isCardTime(time: unknown): time is string {
  return typeof time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function validateCardDetails(value: unknown): CardDetails | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const title = cleanText(input.title, fieldLimits.title);
  const venue = cleanText(input.venue, fieldLimits.venue);
  const address = cleanText(input.address, fieldLimits.address);
  const note = cleanText(input.note, fieldLimits.note);
  const phone = cleanText(input.whatsapp, fieldLimits.whatsapp);
  if (!title || !venue || !address || note === null || phone === null) return null;

  const { date, time } = input;
  if (!isCardDate(date) || !isCardTime(time)) return null;

  const whatsapp = normalizeWhatsApp(phone);
  if (whatsapp === null) return null;
  return { title, date, time, venue, address, note, whatsapp, music: readMusic(input.music) };
}

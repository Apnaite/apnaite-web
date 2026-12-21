import type { BloomInvitation } from "./content";

const weddingDateFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const eventDateFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const timeFormat = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export function weddingDateLabel(date: string) {
  return weddingDateFormat.format(new Date(`${date}T00:00:00Z`));
}

export function scheduleDay(date: string) {
  return eventDateFormat.format(new Date(`${date}T00:00:00Z`));
}

export function scheduleTime(date: string, time: string) {
  return timeFormat.format(new Date(`${date}T${time}:00+05:30`));
}

function calendarText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\n|\r/g, "\\n")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,");
}

function foldLine(line: string) {
  const encoder = new TextEncoder();
  let folded = "";
  let width = 0;

  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (width + bytes > 75) {
      folded += "\r\n ";
      width = 1;
    }
    folded += character;
    width += bytes;
  }

  return folded;
}

export function weddingCalendar(
  invitation: BloomInvitation,
  timing?: {
    time: string;
    durationMinutes: number;
    title?: string;
    location?: string;
    filename?: string;
  },
) {
  const date = new Date(`${invitation.weddingDate}T00:00:00Z`);
  const nextDay = new Date(date.getTime() + 86_400_000).toISOString().slice(0, 10);
  const day = invitation.weddingDate.replaceAll("-", "");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const eventStart = timing ? new Date(`${invitation.weddingDate}T${timing.time}:00+05:30`) : null;
  const eventEnd =
    eventStart && timing ? new Date(eventStart.getTime() + timing.durationMinutes * 60_000) : null;
  const asTimestamp = (value: Date) => value.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Apnaite//Bloom and Brass//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${globalThis.crypto.randomUUID()}@apnaite`,
    `DTSTAMP:${stamp}`,
    eventStart ? `DTSTART:${asTimestamp(eventStart)}` : `DTSTART;VALUE=DATE:${day}`,
    eventEnd ? `DTEND:${asTimestamp(eventEnd)}` : `DTEND;VALUE=DATE:${nextDay.replaceAll("-", "")}`,
    `SUMMARY:${calendarText(timing?.title ?? `${invitation.names.join(" & ")}’s wedding`)}`,
    `LOCATION:${calendarText(timing?.location ?? `${invitation.venue}, ${invitation.address}`)}`,
    ...(timing
      ? [
          "BEGIN:VALARM",
          "TRIGGER:-P1D",
          "ACTION:DISPLAY",
          "DESCRIPTION:" +
            calendarText(timing.title ? timing.title + " tomorrow" : "Wedding tomorrow"),
          "END:VALARM",
        ]
      : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(foldLine)
    .join("\r\n");

  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = timing?.filename ?? "wedding.ics";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

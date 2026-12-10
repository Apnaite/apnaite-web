import type { BloomInvitation } from "../bloom/content";

export const shubhVivahDesign = {
  id: "shubh-vivah",
  title: "Shubh Vivah",
  guest: "/i/shubh-vivah",
  editor: "/designs/shubh-vivah/customize",
} as const;

export const shubhVivahSample: BloomInvitation = {
  names: ["Arjun", "Meera"],
  weddingDate: "2027-02-13",
  venue: "The Grand Lawn",
  address: "Chhatarpur, New Delhi",
  mapUrl: "",
  hostPhone: "",
  family: {
    hosts: "The Malhotra & Iyer families",
    blessings: ["", ""],
  },
  events: [
    { title: "Haldi", date: "2027-02-12", time: "10:00", description: "" },
    { title: "Mehendi & Sangeet", date: "2027-02-12", time: "19:00", description: "" },
    { title: "Wedding (Pheras)", date: "2027-02-13", time: "20:00", description: "" },
    { title: "Reception", date: "2027-02-14", time: "19:30", description: "" },
  ],
};

const stationeryPath = "/arjun-meera-envelope-world.html";
const ceremonyPattern = /\b(wedding|pheras?|vivaa?h|shaadi|saptapadi|mandap)\b/i;

function eventTheme(title: string) {
  if (/\bhaldi\b/i.test(title)) return { theme: "haldi", icon: "☼" };
  if (/\b(mehendi|mehndi|sangeet)\b/i.test(title)) return { theme: "mehendi", icon: "✿" };
  if (/\breception\b/i.test(title)) return { theme: "reception", icon: "✦" };
  return { theme: "wedding", icon: "✧" };
}

function ceremonyDateTime(date: string, time: string) {
  return date + "T" + time + ":00+05:30";
}

export function getStationeryUrl(invitation?: BloomInvitation) {
  if (!invitation) return stationeryPath;

  const { names, venue, address, family, events, weddingDate, mapUrl, hostPhone, galleryUrl } =
    invitation;
  const weddingEvent = events.find(
    ({ title, date }) => date === weddingDate && ceremonyPattern.test(title),
  );
  const weddingStartsAt = ceremonyDateTime(weddingDate, weddingEvent?.time ?? "00:00");
  const venueWithAddress = [venue, address].join(", ");
  const usedIds = new Set<string>();
  const functions = events.map((event, index) => {
    const { theme, icon } = eventTheme(event.title);
    const namedEventId = event === weddingEvent ? "wedding" : theme;
    const reserveWedding = theme === "wedding" && event !== weddingEvent;
    const id = reserveWedding || usedIds.has(namedEventId) ? "event-" + (index + 1) : namedEventId;
    usedIds.add(id);
    return {
      id,
      name: event.title,
      startsAt: ceremonyDateTime(event.date, event.time),
      venue: event.location || venueWithAddress,
      dress: event.outfit ?? "",
      description: event.description,
      subSchedule: event.subSchedule ?? "",
      theme,
      icon,
    };
  });

  // The application validates its share payload before the stationery reads this fragment.
  // Personal details stay in the browser and never appear in the frame request URL.
  const details = {
    couple: names.join(" & "),
    monogram: names.map((name) => Array.from(name)[0]?.toLocaleUpperCase() ?? "").join(" | "),
    families: family?.hosts || "Together with our families",
    blessings: family?.blessings.filter(Boolean) ?? [],
    city: venue,
    venue,
    address,
    mapUrl,
    galleryUrl: galleryUrl ?? "",
    contact: hostPhone ? "+" + hostPhone : "",
    weddingDate,
    weddingStartsAt,
    functions,
  };
  return stationeryPath + "#invite=" + encodeURIComponent(JSON.stringify(details));
}

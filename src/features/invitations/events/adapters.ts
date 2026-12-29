/**
 * Converts between what each design family edits and shows (BloomInvitation for animated
 * designs, CardDetails for two-page cards) and the API's shared event shape.
 */
import { validateBloomInvitation, type BloomInvitation } from "../bloom/content";
import type { CardDesign } from "../two-page/content";
import { validateCardDetails, type CardDetails } from "../two-page/details";
import type { EventContent, Person } from "./types";

const contactName = "Host";

function contact(phone: string): Person[] {
  return phone ? [{ role: "CONTACT", displayName: contactName, phone, showPhone: true }] : [];
}

function contactPhone(content: EventContent) {
  return content.people.find(({ role, phone }) => role === "CONTACT" && phone)?.phone ?? "";
}

export function bloomToEvent(invitation: BloomInvitation): EventContent {
  const { names, family } = invitation;
  return {
    title: names.join(" & "),
    date: invitation.weddingDate,
    story:
      family || invitation.storyNote || invitation.travel
        ? {
            ...(family && { family: { hosts: family.hosts, blessings: family.blessings } }),
            ...(invitation.storyNote && { note: invitation.storyNote }),
            ...(invitation.travel && { travel: invitation.travel }),
          }
        : null,
    people: [
      ...names.map((name, index) => ({
        role: "CELEBRANT" as const,
        displayName: name,
        fullName: family?.fullNames?.[index] || null,
      })),
      ...contact(invitation.hostPhone),
    ],
    venue: {
      name: invitation.venue,
      address: invitation.address,
      mapUrl: invitation.mapUrl || null,
    },
    functions: invitation.events.map((event) => ({
      ...(event.id ? { id: event.id } : {}),
      name: event.title,
      date: event.date,
      startTime: event.time,
      description: event.description || null,
      dressCode: event.outfit || null,
      location: event.location ? { name: event.location, address: null, mapUrl: null } : null,
      schedule: event.subSchedule ? [{ title: event.subSchedule }] : [],
    })),
    customization: {
      ...(invitation.galleryUrl && { galleryUrl: invitation.galleryUrl }),
      ...(invitation.music && { music: invitation.music }),
    },
  };
}

/**
 * `sample` tells which optional parts the design shows (for example the couple's full names),
 * so an edited invitation keeps the same fields as a new one.
 */
export function eventToBloom(content: EventContent, sample: BloomInvitation) {
  const celebrants = content.people.filter(({ role }) => role === "CELEBRANT");
  const family = content.story?.family;
  return validateBloomInvitation({
    names: [celebrants[0]?.displayName ?? "", celebrants[1]?.displayName ?? ""],
    weddingDate: content.date ?? content.functions[0]?.date,
    venue: content.venue.name,
    address: content.venue.address ?? "",
    mapUrl: content.venue.mapUrl ?? "",
    hostPhone: contactPhone(content),
    galleryUrl: content.customization.galleryUrl ?? "",
    music: content.customization.music,
    storyNote: content.story?.note,
    travel: content.story?.travel,
    family: family && {
      hosts: family.hosts,
      blessings: family.blessings,
      ...(sample.family?.fullNames && {
        fullNames: [celebrants[0]?.fullName ?? "", celebrants[1]?.fullName ?? ""],
      }),
    },
    events: content.functions.map((item) => ({
      id: item.id,
      title: item.name,
      date: item.date,
      time: item.startTime,
      description: item.description ?? "",
      outfit: item.dressCode ?? "",
      ...(item.location && { location: item.location.name }),
      ...(item.schedule?.length && {
        subSchedule: item.schedule.map(({ title }) => title).join(" · "),
      }),
    })),
  });
}

/** `functionId` keeps the card's one function the same across edits. */
export function cardToEvent(
  details: CardDetails,
  design: CardDesign,
  functionId: string,
): EventContent {
  return {
    title: details.title,
    date: details.date,
    story: details.note ? { note: details.note } : null,
    people: contact(details.whatsapp),
    venue: { name: details.venue, address: details.address, mapUrl: null },
    functions: [
      { id: functionId, name: design.occasion, date: details.date, startTime: details.time },
    ],
    customization: details.music ? { music: details.music } : {},
  };
}

export function eventToCard(content: EventContent) {
  const [main] = content.functions;
  return validateCardDetails({
    title: content.title,
    date: main?.date ?? content.date,
    time: main?.startTime,
    venue: content.venue.name,
    address: content.venue.address ?? "",
    note: content.story?.note ?? "",
    whatsapp: contactPhone(content),
    music: content.customization.music,
  });
}

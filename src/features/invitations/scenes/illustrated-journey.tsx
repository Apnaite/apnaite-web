import { Fragment, type ComponentType, type ReactNode } from "react";
import { MapPin, RotateCcw } from "lucide-react";
import type { BloomInvitation } from "../bloom/content";
import { scheduleTime, weddingDateLabel } from "../bloom/calendar";
import { Countdown, EventCalendar, Photos, Reply } from "./guest-tools";
import { Wishes } from "./wishes";
import { Album } from "./album";
import { Scenery } from "./scenery";
import shared from "./journey.module.css";
import s from "./heritage.module.css";

import type { IllustratedDesign } from "./heritage";

type JourneyTheme = {
  title: string;
  storyTitle: string;
  story: string;
  travel: string;
  family: readonly string[];
  closing: string;
  photos: readonly string[];
  order: readonly ("welcome" | "date" | "story" | "events" | "venue" | "album")[];
};
export type LeafProps<D> = {
  act: string;
  design: D;
  illustration?: string;
  event?: BloomInvitation["events"][number];
  children: ReactNode;
  original?: boolean;
};
export type JourneyProps<D> = {
  design: D;
  invitation: BloomInvitation;
  sample: boolean;
  replay: () => void;
};
// Each illustrated layout draws its own page, but the editor can focus the
// same event or optional detail in all of them. The countdown also receives
// an event, so only mark actual function pages with the event id.
export function editorAttributes(act: string, event?: BloomInvitation["events"][number]) {
  if (act === "date") return {};
  if (act === "welcome") return { "data-editor-section": "family" };
  if (act === "venue") return { "data-editor-section": "venue" };
  if (event) return { "data-editor-section": "functions", "data-editor-target": event.id };
  const target =
    act === "story"
      ? "story-note"
      : act === "album"
        ? "gallery-url"
        : act === "contact"
          ? "host-phone"
          : undefined;
  return { "data-editor-section": "extras", "data-editor-target": target };
}

function eventArt(title: string) {
  if (/meh[ae]?ndi|henna/i.test(title)) return "mehendi";
  if (/haldi|turmeric/i.test(title)) return "haldi";
  if (/sangeet|music|dance|party|cocktail|reception|dinner/i.test(title)) return "sangeet";
  if (/ceremony|wedding|shaadi|phera|vivah/i.test(title)) return "wedding";
  return "";
}
const extraPhotos: Partial<Record<IllustratedDesign, readonly string[]>> = {
  rambagh: [
    "rosewater-folio/portrait-one",
    "rosewater-folio/portrait-two",
    "jaipur/rings",
    "jaipur/walk",
  ],
  sheesh: ["sheesh-mahal/portrait-4", "sheesh-mahal/portrait-5"],
};

export function IllustratedJourney<D extends IllustratedDesign>({
  design,
  invitation: inv,
  sample,
  replay,
  theme,
  leaf: Leaf,
  stage,
  wishes,
  photos,
  storyLink,
  welcome,
  calendar,
  style,
}: JourneyProps<D> & {
  theme: JourneyTheme;
  leaf: ComponentType<LeafProps<D>>;
  stage: ReactNode;
  wishes?: ReactNode;
  photos?: ReactNode;
  storyLink?: ReactNode;
  welcome?: ReactNode;
  calendar?: ReactNode;
  style?: string;
}) {
  const { family, events, names, venue, address, hostPhone, weddingDate, galleryUrl } = inv;
  const event =
    events.find((e) => e.date === weddingDate && eventArt(e.title) === "wedding") ??
    events.find((e) => e.date === weddingDate);
  const story = sample ? theme.story : inv.storyNote;
  const travel = sample ? theme.travel : inv.travel;
  const listed = family?.blessings.filter(Boolean) ?? [];
  const blessings = sample && !listed.length ? theme.family : listed;
  const maps =
    inv.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + ", " + address);
  const engagement = design === "qatra";
  // Bloom's two plates are part of the invitation artwork, even without an album link.
  const showArtwork = sample || design === "bloom";
  const pages = {
    welcome: (
      <Leaf design={design} act="welcome">
        {welcome ?? (
          <>
            <small>{theme.title}</small>
            <p>{family?.hosts?.replaceAll("|", "·") || "Together with our families"}</p>
            <h2>
              {family?.fullNames?.[0] || names[0]} <i>&amp;</i> {family?.fullNames?.[1] || names[1]}
            </h2>
            <p>invite you to celebrate their {engagement ? "engagement" : "wedding"}</p>
            <strong>{weddingDateLabel(weddingDate)}</strong>
            {blessings.length > 0 && (
              <>
                <small>With the blessings of</small>
                <p>{blessings.join(" · ")}</p>
              </>
            )}
          </>
        )}
      </Leaf>
    ),
    story: story && (
      <Leaf design={design} act="story">
        <small>Our story</small>
        <h2>{sample ? theme.storyTitle : names.join(" & ")}</h2>
        <p>{story}</p>
        {storyLink}
      </Leaf>
    ),
    date: (
      <Leaf design={design} act="date" event={event}>
        {calendar}
        <Countdown
          start={weddingDate + "T" + (event?.time ?? "00:00") + ":00+05:30"}
          label={engagement ? "Counting down to the engagement" : undefined}
        />
      </Leaf>
    ),
    events: events.map((e, i) => {
      const art = eventArt(e.title);
      const act = art === "wedding" ? "vows" : art === "sangeet" ? "dance" : "gathering";
      const away = design === "shubh" && sample && !!e.location;
      const outfit =
        e.outfit ||
        (engagement && sample ? ["Pearl and champagne", "Evening festive"][i] : undefined);
      return (
        <Leaf design={design} act={act} event={e} illustration={art} key={e.id ?? i}>
          <small>
            {engagement ? "By the lake" : "The celebrations"} · {String(i + 1).padStart(2, "0")}
          </small>
          <h3>{e.title}</h3>
          <strong>{weddingDateLabel(e.date)}</strong>
          <p className={s.time}>{scheduleTime(e.date, e.time)} IST</p>
          <p>{away ? e.location : [e.location, venue].filter(Boolean).join(" · ")}</p>
          {e.description && <p>{e.description}</p>}
          {e.subSchedule && <p>{e.subSchedule.split("|").join(" · ")}</p>}
          {outfit && (
            <p>
              <em>Dress code</em> · {outfit}
            </p>
          )}
          <EventCalendar inv={inv} index={i} room={e.location} separateVenue={away} />
        </Leaf>
      );
    }),
    venue: (
      <Leaf design={design} act="venue">
        <small>The venue</small>
        <h2>{venue}</h2>
        <p>{address}</p>
        <a className={shared.button} href={maps} target="_blank" rel="noreferrer">
          <MapPin size={16} /> Get directions
        </a>
        {travel && (
          <>
            <small>Travel &amp; stay</small>
            <p>{travel}</p>
          </>
        )}
      </Leaf>
    ),
    album: (showArtwork || galleryUrl) && (
      <Leaf design={design} act="album">
        <small>Little moments</small>
        <h2>
          {showArtwork && (design === "kashti" || design === "bloom")
            ? "Painted memories"
            : "Our photo album"}
        </h2>
        {showArtwork && (
          <Album images={theme.photos} extra={extraPhotos[design]} className={s.album} />
        )}
        {galleryUrl && (
          <a className={shared.button} href={galleryUrl} target="_blank" rel="noreferrer">
            Open photo album
          </a>
        )}
      </Leaf>
    ),
  };

  return (
    <div id="journey" className={[s.world, style].filter(Boolean).join(" ")} data-design={design}>
      <Scenery place={design}>{stage}</Scenery>
      {theme.order.map((key) => (
        <Fragment key={key}>{pages[key]}</Fragment>
      ))}
      <Leaf design={design} act="reply">
        <Reply key={events.map((e) => e.id ?? e.title).join("|")} inv={inv} sample={sample} />
      </Leaf>
      <Leaf design={design} act="wishes" original={!!wishes}>
        {wishes ?? <Wishes inv={inv} sample={sample} design={design} />}
      </Leaf>
      <Leaf design={design} act="photos" original={!!photos}>
        {photos ?? <Photos />}
      </Leaf>
      {(hostPhone || sample) && (
        <Leaf design={design} act="contact">
          <small>Need a hand?</small>
          <h3>Contact the hosts</h3>
          {sample ? (
            <p>WhatsApp · Sample contact</p>
          ) : (
            <a
              className={shared.button}
              href={"https://wa.me/" + hostPhone}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp +{hostPhone}
            </a>
          )}
        </Leaf>
      )}
      <Leaf design={design} act="finale">
        <small>{theme.closing}</small>
        <h2>Thank you</h2>
        <p>With love, {names.join(" & ")}</p>
        <button type="button" data-replay-opening className={shared.button} onClick={replay}>
          <RotateCcw size={15} />
          Replay opening
        </button>
      </Leaf>
    </div>
  );
}

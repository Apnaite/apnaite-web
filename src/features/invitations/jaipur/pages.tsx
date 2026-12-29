"use client";

import { CalendarPlus } from "lucide-react";
import { weddingDateLabel, weddingCalendar } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import {
  IllustratedJourney,
  editorSection,
  type LeafProps,
  type JourneyProps,
} from "../scenes/illustrated-journey";
import base from "../scenes/heritage.module.css";
import shared from "../scenes/journey.module.css";
import { ChapterArt, Cloth } from "./programme";
import s from "./pages.module.css";

const theme = {
  title: "A wedding in Jaipur",
  storyTitle: "The crooked lotus",
  story:
    "At a block printing class in Jaipur, we both reached for the same wooden lotus. Our first print came out crooked. We framed it anyway.",
  travel:
    "The welcome desk is beside the palace entrance. Ask there for a ride to the gardens or help with your room.",
  family: [],
  photos: ["jaipur/rings", "jaipur/walk"],
  closing: "With the warmest wishes",
  order: ["welcome", "story", "date", "events", "album", "venue"],
} as const;

function Family({ invitation: { family, names, weddingDate } }: { invitation: BloomInvitation }) {
  return (
    <>
      <small>{family?.hosts?.replaceAll("|", "·") || "Together with our families"}</small>
      {names.map((short, i) => {
        const name = family?.fullNames?.[i] || short;
        return (
          <div key={i}>
            {i === 1 && <i className={s.and}>&amp;</i>}
            <h2 data-long={name.length > 17 || undefined}>{name}</h2>
            {family?.blessings[i] && <p>{family.blessings[i]}</p>}
          </div>
        );
      })}
      <p className={s.pledge}>Join us as we celebrate our wedding with the people we love.</p>
      <strong>{weddingDateLabel(weddingDate)}</strong>
    </>
  );
}

const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" });

function WeddingMonth({ invitation }: { invitation: BloomInvitation }) {
  const { weddingDate, events, names } = invitation;
  const date = new Date(weddingDate + "T00:00:00Z");
  const start = new Date(date);
  start.setUTCDate(1);
  const offset = start.getUTCDay();
  start.setUTCMonth(start.getUTCMonth() + 1, 0);
  const days = start.getUTCDate();

  // A guest might be invited to celebrations on other days only.
  const sameDay = events.filter((event) => event.date === weddingDate);
  const ceremony =
    sameDay.find((event) => /wedding|vivah|phera|nikah|shaadi|ceremony/i.test(event.title)) ??
    sameDay[0];
  function addToCalendar() {
    weddingCalendar(
      invitation,
      ceremony && {
        title: ceremony.title + " · " + names.join(" & "),
        time: ceremony.time,
        durationMinutes: 120,
        location: [ceremony.location, invitation.venue, invitation.address]
          .filter(Boolean)
          .join(", "),
      },
    );
  }
  return (
    <figure>
      <small>Save the date</small>
      <h2>
        {monthName.format(date)} <i>{date.getUTCFullYear()}</i>
      </h2>
      <div className={s.calendar} role="img" aria-label={weddingDateLabel(weddingDate)}>
        {"SMTWTFS".split("").map((v, i) => (
          <b key={i}>{v}</b>
        ))}
        {Array.from({ length: offset + days }, (_, i) => (
          <span key={i}>
            {i === offset + date.getUTCDate() - 1 && <i data-day="" />}
            {i >= offset ? i - offset + 1 : ""}
          </span>
        ))}
      </div>
      <button type="button" className={shared.button} onClick={addToCalendar}>
        <CalendarPlus size={16} /> Save wedding date
      </button>
    </figure>
  );
}

function ClothPanel(props: LeafProps<"neel">) {
  const { act, event, children } = props;
  const celebration = act !== "date" && event;
  const shade = celebration
    ? /reception|dinner|cocktail/i.test(event.title)
      ? "ochre"
      : act === "dance"
        ? "midnight"
        : act === "vows"
          ? "madder"
          : "sage"
    : ["story", "venue", "contact"].includes(act)
      ? "midnight"
      : "ivory";
  return (
    <section
      className={shared.passage + " " + s.panel}
      data-act={act}
      data-still={act === "reply" || act === "wishes" || undefined}
      data-print={shade}
      data-long={(celebration && event.title.length > 15) || undefined}
      data-editor-section={editorSection(act)}
    >
      <div className={shared.frame + " " + base.frame + " " + s.frame}>
        <div className={base.page + " " + s.page} data-leaf="">
          <ChapterArt {...props} />
          <div className={base.copy + " " + s.copy} data-lines="">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NeelJourney(props: Omit<JourneyProps<"neel">, "design">) {
  return (
    <IllustratedJourney
      {...props}
      design="neel"
      theme={theme}
      leaf={ClothPanel}
      style={s.book}
      welcome={<Family invitation={props.invitation} />}
      calendar={<WeddingMonth invitation={props.invitation} />}
      stage={<Cloth />}
    />
  );
}

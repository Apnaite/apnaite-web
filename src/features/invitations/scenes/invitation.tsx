"use client";

import { ArrowDown, CalendarDays, MapPin, RotateCcw } from "lucide-react";
import { Link } from "@/components/ui/link";
import { useState, type CSSProperties } from "react";
import { weddingCalendar, weddingDateLabel, scheduleDay, scheduleTime } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useScrollOpening } from "../components/use-scroll-opening";
import { Journey } from "./journey";
import { AtelierJourney } from "./atelier-journey";
import { Entrance } from "./entrance";
import { AtelierOpening } from "./atelier";
import { journeyFor, journeyPlaces, openingHint, widePictureOnly, type Scene } from "./content";
import s from "./scene.module.css";

function Opening({ scene, names }: { scene: Scene; names: string[] }) {
  const night = scene.id === "jashn-noir";
  return (
    <div aria-hidden className={s.effects}>
      {night ? (
        [0, 1, 2, 3].map((i) => (
          <span key={i} className={s.burst}>
            {Array.from({ length: 36 }, (_, n) => (
              <i
                key={n}
                style={
                  {
                    rotate: n * 10 + "deg",
                    "--radius": (n % 3 === 0 ? 12 : n % 2 ? 21 : 18) + "cqw",
                  } as CSSProperties
                }
              />
            ))}
          </span>
        ))
      ) : (
        <>
          <div className={s.left} />
          <div className={s.right} />
          <span className={s.seal}>{names.map((name) => Array.from(name)[0]).join(" · ")}</span>
        </>
      )}
      {/* Deterministic positions keep the preview recording and guest artwork in sync. */}
      {Array.from({ length: 26 }, (_, n) => (
        <i
          key={n}
          className={s.mote}
          style={
            {
              left: ((n * 37) % 100) + "%",
              animationDelay: 0.65 + ((n * 17) % 31) / 10 + "s",
              animationDuration: 3.6 + (n % 4) * 0.6 + "s",
              "--drift": (n % 2 ? -1 : 1) * (6 + (n % 12)) + "cqw",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function SceneInvitation({
  scene,
  saved,
  previewNav,
}: {
  scene: Scene;
  saved?: BloomInvitation;
  previewNav?: React.ReactNode;
}) {
  const { invitation, isSample, pending, unsupported } = useInvitationDetails(scene.sample, saved);
  const [play, setPlay] = useState(0);
  // The letter starts 350 ms later than the doors. Hold until the last panel clears.
  const holdMs = scene.id === "lotus-dawn" ? 2650 : 2300;
  const waiting = useScrollOpening(invitation && play === 0 ? holdMs : 0);
  if (!invitation)
    return (
      <main className="grid min-h-svh place-content-center text-center" role="status">
        {pending
          ? "Opening the invitation…"
          : unsupported
            ? "Open this invitation in an up-to-date browser."
            : "Please ask your hosts for the complete invitation link."}
      </main>
    );
  const { names, weddingDate, events, venue, address, family, mapUrl, hostPhone, galleryUrl } =
    invitation;
  const maps =
    mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + ", " + address);
  const palette = scene.art ?? scene.entry;
  const artRoot = "/images/invitation-templates/scenes/" + scene.id;
  const theme: CSSProperties & Record<`--${string}`, string | undefined> = {
    "--paper": palette?.paper,
    "--ink": palette?.ink,
    "--gold": palette?.gold,
    "--foil": palette?.foil,
    "--art": "url(" + artRoot + ".webp)",
  };
  if (scene.entry) {
    // A design without a phone-size picture shows its wide one on phones too.
    const phoneArt = widePictureOnly.includes(scene.entry.place) ? "" : "-mobile";
    theme["--hall-phone"] = "url(" + artRoot + phoneArt + ".webp)";
    if (scene.entry.place === "temple" || scene.entry.place === "haveli") {
      theme["--gate"] = "url(" + artRoot + "-gate.webp)";
      theme["--gate-phone"] = "url(" + artRoot + "-gate-mobile.webp)";
      theme["--pier"] = "url(" + artRoot + "-pillar.webp)";
    } else if (journeyPlaces.some((place) => place === scene.entry?.place)) {
      theme["--foreground"] = "url(" + artRoot + "-foreground.webp)";
    }
  }
  const place = journeyFor(scene);
  const journey = place && (
    <Journey
      place={place}
      invitation={invitation}
      sample={isSample}
      replay={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        setPlay((v) => v + 1);
      }}
    />
  );
  const celebrations = (
    // Family lines sit at the top of this part, and only once the hosts have written them.
    <section className={s.details} id="celebrations" data-editor-section="functions family">
      {family?.blessings.some(Boolean) && (
        <p>With the blessings of {family.blessings.filter(Boolean).join(" & ")}</p>
      )}
      <p className={s.label}>{family?.hosts}</p>
      <h2>The celebrations</h2>
      {events.map((e, i) => (
        <article key={i} data-editor-section="functions">
          <p className={s.label}>
            {scheduleDay(e.date)} · {scheduleTime(e.date, e.time)} IST
          </p>
          <h3>{e.title}</h3>
          {e.location && <strong>{e.location}</strong>}
          <p>{e.description}</p>
          {e.subSchedule && <p>{e.subSchedule}</p>}
          {e.outfit && <em>Dress · {e.outfit}</em>}
        </article>
      ))}
      <footer data-editor-section="venue extras">
        <p className={s.label}>The venue</p>
        <h3>{venue}</h3>
        <p>{address}</p>
        <nav>
          <a href={maps} target="_blank" rel="noreferrer">
            <MapPin size={16} /> Directions
          </a>
          <button onClick={() => weddingCalendar(invitation)}>
            <CalendarDays size={16} /> Save the date
          </button>
          {galleryUrl && (
            <a href={galleryUrl} target="_blank" rel="noreferrer">
              Photo album
            </a>
          )}
          {hostPhone && (
            <a
              href={
                "https://wa.me/" +
                hostPhone +
                "?text=" +
                encodeURIComponent(
                  "Hi! I’m replying to the wedding invitation for " + names.join(" & ") + ".",
                )
              }
            >
              RSVP on WhatsApp
            </a>
          )}
        </nav>
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            setPlay((v) => v + 1);
          }}
        >
          <RotateCcw size={14} /> Replay invitation
        </button>
      </footer>
    </section>
  );
  return (
    <main
      className={s.world}
      data-entry={place}
      data-scene={scene.id}
      data-motion={scene.art?.motion}
      data-font={scene.art?.font}
      style={theme}
    >
      <InvitationMusic design={scene.id} choice={invitation.music} sample={isSample} />
      {isSample && (
        <header className={s.bar}>
          {previewNav ?? (
            <>
              <Link href="/invitations#animated-invitations">All designs</Link>
              <Link href={scene.editor}>Use this design ↗</Link>
            </>
          )}
        </header>
      )}
      {scene.entry ? (
        <Entrance
          animationKey={play}
          place={scene.entry.place}
          invitation={invitation}
          waiting={waiting}
          replay={() => setPlay((v) => v + 1)}
        >
          {journey}
        </Entrance>
      ) : journey ? (
        <AtelierJourney
          scene={scene}
          animationKey={play}
          waiting={waiting}
          replay={() => setPlay((v) => v + 1)}
          invitation={invitation}
        >
          {journey}
        </AtelierJourney>
      ) : (
        <div className={s.book}>
          <section
            key={play}
            className={s.cover}
            data-waiting={waiting || undefined}
            data-editor-section="cover"
          >
            {waiting && (
              <span className={s.hint}>
                {openingHint(scene.id)} <ArrowDown size={14} />
              </span>
            )}
            {scene.art ? (
              <AtelierOpening motion={scene.art.motion} names={names} />
            ) : (
              <Opening scene={scene} names={names} />
            )}
            <div className={s.copy}>
              <p className={s.label}>The wedding of</p>
              <h1>
                {names.map((name, i) => (
                  <span
                    style={
                      scene.art
                        ? ({ "--letters": Math.max(1, Array.from(name).length) } as CSSProperties)
                        : undefined
                    }
                    data-long={name.length > 10 || undefined}
                    key={i}
                  >
                    {i === 1 && <em>&amp;</em>}
                    {name}
                  </span>
                ))}
              </h1>
              <p className={s.date}>{weddingDateLabel(weddingDate)}</p>
              <p>{venue}</p>
            </div>
            <button
              type="button"
              data-open-invitation
              className={s.down}
              onClick={() => document.getElementById("celebrations")?.scrollIntoView()}
            >
              Celebrations <ArrowDown size={14} />
            </button>
          </section>
          {celebrations}
        </div>
      )}
    </main>
  );
}

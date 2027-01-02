"use client";

import { Link } from "@/components/ui/link";
import { useState, type CSSProperties } from "react";
import type { BloomInvitation } from "../bloom/content";
import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useScrollOpening } from "../components/use-scroll-opening";
import { Journey } from "./journey";
import { AtelierJourney } from "./atelier-journey";
import { Entrance } from "./entrance";
import { AtelierOpening } from "./atelier";
import { journeyPlaces, widePictureOnly, type Scene } from "./content";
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
  const framed = useIsInvitationFrame();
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
  const journey = (
    <Journey
      place={scene.place}
      invitation={invitation}
      sample={isSample}
      replay={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        setPlay((v) => v + 1);
      }}
    />
  );
  return (
    <main
      className={s.world}
      data-entry={scene.place}
      data-scene={scene.id}
      data-motion={scene.art?.motion}
      data-font={scene.art?.font}
      style={theme}
    >
      <InvitationMusic design={scene.id} choice={invitation.music} sample={isSample} />
      {isSample && !framed && (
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
      ) : (
        <AtelierJourney
          scene={scene}
          opening={
            scene.art ? (
              <AtelierOpening motion={scene.art.motion} names={invitation.names} />
            ) : (
              <Opening scene={scene} names={invitation.names} />
            )
          }
          animationKey={play}
          waiting={waiting}
          replay={() => setPlay((v) => v + 1)}
          invitation={invitation}
        >
          {journey}
        </AtelierJourney>
      )}
    </main>
  );
}

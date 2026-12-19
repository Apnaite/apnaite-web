"use client";

import { CalendarDays } from "lucide-react";
import Image from "next/image";
import { useId, type CSSProperties } from "react";

import { weddingCalendar, weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useInvitationReveal } from "../components/use-invitation-reveal";
import styles from "./opening.module.css";

export type RambaghInvitation = BloomInvitation & {
  family?: { hosts: string; blessings: [string, string]; fullNames?: [string, string] };
};

type OpeningProps = { invite: RambaghInvitation; baseArt: string };

const imageSizes = "(max-width: 700px) 84vw, 640px";
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  weekday: "long",
  timeZone: "UTC",
});

function scrollDate(date: string) {
  const parts = new Map(
    shortDate.formatToParts(new Date(`${date}T00:00:00Z`)).map(({ type, value }) => [type, value]),
  );
  const day = Number(parts.get("day"));
  const suffix = day >= 11 && day <= 13 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th");
  return `${day}${suffix} ${parts.get("month")} ${parts.get("year")}, ${parts.get("weekday")}`;
}

function ScrollMonogram({ names }: { names: BloomInvitation["names"] }) {
  const initials = names.map((name) => Array.from(name.trim())[0]?.toLocaleUpperCase());
  return (
    <span className={styles.monogram} aria-hidden="true">
      <span className={styles.firstInitial}>{initials[0]}</span>
      <span className={styles.secondInitial}>{initials[1]}</span>
      <i className={styles.metalSprig} />
      <i className={styles.rustPetal} />
    </span>
  );
}

const petals = Array.from({ length: 42 }, (_, index) => {
  const phase = (index * 73) % 100;
  return {
    "--left": `${((index * 29 + 4) % 104) - 2}%`,
    "--top": `${((index * 41 + 5) % 103) - 14}%`,
    "--delay": `${(index * 83) % 1070}ms`,
    "--duration": `${2600 + ((index * 177) % 2100)}ms`,
    "--distance": `${26 + ((index * 67) % 49)}cqw`,
    "--side": `${((index * 113) % 47) - 23}cqw`,
    "--angle": `${((index * 101) % 244) - 122}deg`,
    "--size": `${1.8 + (phase % 38) / 12}cqw`,
    "--petal-paint":
      phase > 74 ? "#c38eab" : phase > 51 ? "#e8b1bb" : phase > 30 ? "#ad3154" : "#cf5377",
  } as CSSProperties;
});

export function RambaghOpening({ invite, baseArt }: OpeningProps) {
  const { open, openFromTap, stage, title: nameHeading } = useInvitationReveal(980, true);
  const detailsId = useId();
  const wedding = invite.events.find(
    (event) => event.date === invite.weddingDate && /wedding|vivah/i.test(event.title),
  );
  const venueLabel =
    /\bJaipur\b/i.test(invite.address) && !/\bJaipur\b/i.test(invite.venue)
      ? `${invite.venue}, Jaipur`
      : invite.venue;

  return (
    <>
      <figure className={styles.card}>
        <Image
          src={`${baseArt}/devotion-art.webp`}
          alt="Lord Ganesha seated on a lotus, surrounded by hanging bells and peacocks"
          fill
          preload
          sizes={imageSizes}
          className={styles.art}
        />
      </figure>

      <section
        className={`${styles.card} ${styles.scrollCard}`}
        ref={stage}
        data-open={open}
        aria-label="Wedding invitation"
        data-editor-section="cover"
      >
        <Image
          src={`${baseArt}/scroll-art.webp`}
          alt=""
          fill
          sizes={imageSizes}
          className={styles.art}
        />

        <div className={styles.mechanism}>
          <div className={styles.rod} aria-hidden="true" />
          <div className={styles.sheet}>
            <ScrollMonogram names={invite.names} />
            <div id={detailsId} className={styles.sheetDetails} inert={!open}>
              <div className={styles.detailContent}>
                <p className={styles.invitationLabel}>Wedding invitation</p>
                <h1 ref={nameHeading} className={styles.names} tabIndex={-1}>
                  <span>{invite.names[0]}</span>
                  <small>and</small>
                  <span>{invite.names[1]}</span>
                </h1>
                <button
                  className={styles.dateButton}
                  type="button"
                  onClick={() =>
                    weddingCalendar(
                      invite,
                      wedding ? { time: wedding.time, durationMinutes: 270 } : undefined,
                    )
                  }
                  aria-label={`Add ${weddingDateLabel(invite.weddingDate)} to your calendar`}
                >
                  <CalendarDays size={13} strokeWidth={1.35} aria-hidden="true" />
                  <time dateTime={invite.weddingDate}>{scrollDate(invite.weddingDate)}</time>
                </button>
                <p className={styles.dateHint}>Tap the date to add it to your calendar</p>
                <p className={styles.venue}>{venueLabel}</p>
              </div>
            </div>
          </div>
          <div className={styles.rod} aria-hidden="true" />
          {!open && (
            <button
              className={styles.open}
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={openFromTap}
            >
              <span>Tap or scroll to open</span>
            </button>
          )}
        </div>

        <div className={styles.petals} aria-hidden="true">
          {petals.map((style, i) => (
            <span key={i} style={style} />
          ))}
        </div>
      </section>
    </>
  );
}

export function RambaghFamily({ invite, baseArt }: OpeningProps) {
  const blessingTitle = useId();
  const familyTitle = useId();
  const hosts = invite.family?.hosts.trim();
  const blessings = invite.family?.blessings.map((line) => line.trim()).filter(Boolean) ?? [];
  const first = invite.family?.fullNames?.[0] || invite.names[0];
  const second = invite.family?.fullNames?.[1] || invite.names[1];

  return (
    <>
      <section
        className={`${styles.card} ${styles.blessingCard}`}
        aria-labelledby={blessingTitle}
        data-editor-section="family"
      >
        <div className={styles.chains} aria-hidden="true">
          <i />
          <i />
        </div>
        <div className={styles.familyCopy}>
          <h2 id={blessingTitle}>With the blessings of</h2>
          {blessings.length ? (
            <>
              <p className={styles.blessingName}>{blessings[0]}</p>
              {blessings[1] && (
                <>
                  <p className={styles.joiner}>and</p>
                  <p className={styles.blessingName}>{blessings[1]}</p>
                </>
              )}
            </>
          ) : (
            <p className={styles.blessingName}>Our families and elders</p>
          )}
        </div>
      </section>

      <section
        className={`${styles.card} ${styles.familyCard}`}
        aria-labelledby={familyTitle}
        data-editor-section="family"
      >
        <Image
          src={`${baseArt}/canopy-art.webp`}
          alt=""
          fill
          sizes={imageSizes}
          className={styles.art}
        />
        <div className={styles.familyCopy}>
          <p className={styles.formalIntro}>
            {hosts
              ? `${hosts} requests your gracious presence at the wedding of${hosts === "Smt. Meera Kapoor" ? " her daughter" : ""}`
              : "Together with our families, we request your gracious presence at the wedding of"}
          </p>
          <h2 id={familyTitle} className={styles.formalNames}>
            <span>{second}</span>
            <small className={styles.joiner}>with</small>
            <span>{first}</span>
          </h2>
        </div>
      </section>
    </>
  );
}

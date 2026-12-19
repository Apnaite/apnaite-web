"use client";

import { CalendarDays } from "lucide-react";
import { useId, type CSSProperties } from "react";

import { weddingCalendar, weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useInvitationReveal } from "../components/use-invitation-reveal";
import styles from "./cover.module.css";

type RosewaterInvitation = BloomInvitation & {
  family?: { hosts: string; blessings: [string, string] };
};

type CoverProps = { invite: RosewaterInvitation; baseArt: string };
type FamilyProps = CoverProps & { isSample: boolean };

function letterArt(baseArt: string) {
  return { "--letter-art": `url("${baseArt}/letter.webp")` } as CSSProperties;
}

function Monogram({ names }: { names: BloomInvitation["names"] }) {
  const initials = names.map((name) => Array.from(name.trim())[0]?.toLocaleUpperCase()).join("");
  return <span aria-hidden="true">{initials}</span>;
}

export function RosewaterCover({ invite, baseArt }: CoverProps) {
  const { open, openFromTap, stage, title } = useInvitationReveal(880);
  const detailsId = useId();

  return (
    <section
      ref={stage}
      className={styles.cover}
      aria-label="Wedding invitation"
      style={letterArt(baseArt)}
      data-editor-section="cover"
    >
      <div className={styles.folio} data-open={open}>
        <div className={styles.illustration} aria-hidden="true">
          <div className={styles.illustrationLeft} />
          <div className={styles.illustrationRight} />
        </div>

        <div className={styles.rollerTop} aria-hidden="true" />
        <div className={styles.rollerBottom} aria-hidden="true" />

        <div className={styles.petals} aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} />
          ))}
        </div>

        <button
          className={styles.sealButton}
          type="button"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={openFromTap}
          disabled={open}
        >
          <span className={styles.wax}>
            <Monogram names={invite.names} />
          </span>
          <span className={styles.sealLabel}>Tap or scroll to open</span>
        </button>

        <div id={detailsId} className={styles.inside} inert={!open}>
          <p className={styles.eyebrow}>The wedding of</p>
          <h1 ref={title} className={styles.names} tabIndex={-1}>
            <span>{invite.names[0]}</span>
            <i>&amp;</i>
            <span>{invite.names[1]}</span>
          </h1>
          <p className={styles.date}>
            <time dateTime={invite.weddingDate}>{weddingDateLabel(invite.weddingDate)}</time>
          </p>
          <p className={styles.coverVenue}>{invite.venue}</p>
          <button className={styles.calendar} type="button" onClick={() => weddingCalendar(invite)}>
            <CalendarDays size={16} aria-hidden="true" />
            Add to calendar
          </button>
        </div>
      </div>
    </section>
  );
}

export function RosewaterFamily({ invite, baseArt, isSample }: FamilyProps) {
  const familyId = useId();
  const blessingsId = useId();
  const [first, second] = invite.names;
  const hosts = invite.family?.hosts.trim();
  const blessings = invite.family?.blessings.map((line) => line.trim()).filter(Boolean);
  const lines = blessings?.length
    ? blessings
    : [
        "Your presence and blessings would mean so much to us.",
        ...(isSample ? ["May love make a home in every day you share."] : []),
      ];

  return (
    <div className={styles.family} style={letterArt(baseArt)} data-editor-section="family">
      <section className={styles.familyLetter} aria-labelledby={familyId}>
        <div className={styles.familyMark} aria-hidden="true">
          <Monogram names={invite.names} />
        </div>
        <h2 id={familyId}>A family invitation</h2>
        {hosts && <p className={styles.hosts}>{hosts}</p>}
        <p>
          With joy, we invite you to celebrate the wedding of {first} and {second}.
        </p>
        <p>We look forward to sharing the day with you.</p>
      </section>

      <section className={styles.blessings} aria-labelledby={blessingsId}>
        <div className={styles.brassDrops} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h2 id={blessingsId}>With blessings</h2>
        {lines.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </section>
    </div>
  );
}

"use client";

import { ArrowDown, ArrowUpRight, CalendarDays } from "lucide-react";
import { PaperJourney, type PaperReveal } from "../components/paper-journey";
import Image from "next/image";
import { Link } from "@/components/ui/link";

import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";

import { weddingCalendar, weddingDateLabel } from "./calendar";
import { bloomDesign, bloomSample, type BloomInvitation } from "./content";
import styles from "./bloom.module.css";

function firstInitial(name: string) {
  const segment = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name);
  return Array.from(segment)[0]?.segment.toLocaleUpperCase();
}

export function BloomInvitationPage({
  saved,
  previewNav,
}: { saved?: BloomInvitation; previewNav?: React.ReactNode } = {}) {
  const framed = useIsInvitationFrame();
  const { payload, pending, unsupported, invitation, isSample } = useInvitationDetails(
    bloomSample,
    saved,
  );
  if (!invitation) {
    return (
      <main className={styles.invitation}>
        <section className={`${styles.chapter} ${styles.chapterDark}`}>
          {pending ? (
            <p role="status">Opening your invitation…</p>
          ) : (
            <>
              <h1 className={styles.chapterHeading}>
                {unsupported
                  ? "This invitation needs a newer browser."
                  : "This invitation link is incomplete."}
              </h1>
              <p className={styles.intro}>
                {unsupported
                  ? "Open the same link in an updated browser."
                  : "Ask your host for the full link, or open the sample invitation."}
              </p>
              <div className={styles.actions}>
                <a href={bloomDesign.guest} className={styles.buttonQuiet}>
                  Open the sample
                </a>
              </div>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className={styles.invitation}>
      <InvitationMusic design={bloomDesign.id} choice={invitation.music} sample={isSample} />
      {isSample && !framed && (
        <div className={styles.utility}>
          {previewNav ?? (
            <>
              <Link href="/" className={styles.wordmark}>
                Apnaite
              </Link>
              <div className={styles.utilityActions}>
                <Link href={bloomDesign.editor}>
                  Use this design <ArrowUpRight size={14} aria-hidden />
                </Link>
              </div>
            </>
          )}
        </div>
      )}
      <PaperJourney
        key={payload ?? "sample"}
        design="bloom"
        invitation={invitation}
        sample={isSample}
      >
        {(reveal) => <BloomCover invitation={invitation} reveal={reveal} />}
      </PaperJourney>
    </main>
  );
}

function BloomCover({ invitation, reveal }: { invitation: BloomInvitation; reveal: PaperReveal }) {
  const { open: isOpen, openFromTap, title: namesHeading } = reveal;
  const [first, second] = invitation.names;
  const dateLabel = weddingDateLabel(invitation.weddingDate);
  function goToSchedule() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("journey")?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  }
  return (
    <section className={styles.stage} data-open={isOpen} aria-label="Wedding invitation">
      <div className={styles.scenery} aria-hidden>
        <Image src={`${bloomDesign.images}/garden.webp`} alt="" fill preload sizes="100vw" />
      </div>
      {isOpen && (
        <div className={styles.petals} aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      )}
      <div className={styles.stageInner}>
        {!isOpen && (
          <div className={styles.closedHeading}>
            <p>With the blessings of our families</p>
            <h1>A wedding in bloom.</h1>
          </div>
        )}
        <div className={styles.scrollcase}>
          <div className={styles.rod} aria-hidden />
          <div className={styles.paper} aria-hidden={!isOpen} inert={!isOpen} id="wedding-scroll">
            <span className={styles.monogram} aria-hidden>
              {firstInitial(first)} {firstInitial(second)}
            </span>
            <p className={styles.eyebrow}>The wedding of</p>
            {isOpen && (
              <h1
                aria-label={`${first} and ${second}`}
                ref={namesHeading}
                tabIndex={-1}
                className={styles.names}
              >
                <span>{first}</span> <i>&amp;</i> <span>{second}</span>
              </h1>
            )}
            <button
              type="button"
              className={styles.dateLink}
              aria-label={`Add ${dateLabel} to your calendar`}
              onClick={() => weddingCalendar(invitation)}
            >
              <CalendarDays size={17} aria-hidden /> {dateLabel}
            </button>
            <p className={styles.venue}>
              {invitation.venue}
              <br />
              {invitation.address}
            </p>
          </div>
          <div className={styles.rod} aria-hidden />
        </div>
        <button
          type="button"
          className={styles.envelope}
          onClick={openFromTap}
          aria-expanded={isOpen}
          aria-controls="wedding-scroll"
        >
          Tap or scroll to open
        </button>
      </div>
      <button type="button" className={styles.jump} onClick={goToSchedule}>
        Explore the invitation <ArrowDown size={16} aria-hidden />
      </button>
    </section>
  );
}

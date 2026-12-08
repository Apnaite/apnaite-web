"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Container, Section } from "@/components/layout";
import { Button } from "@/components/ui";

import { invitationStyles, sections } from "../content";
import { otherInvitations, weddingInvitation, type GuestInvitation } from "../invitation-gallery";
import { GuestInvitationDialog } from "./guest-invitation-dialog";
import styles from "./invitation-gallery.module.css";
import { OpenSampleButton } from "./sample-dialog/open-sample-button";

export function InvitationStylesSection() {
  const [invitation, setInvitation] = useState<GuestInvitation | null>(null);

  useEffect(() => {
    if (window.location.hash !== `#${sections.invitations}`) return;

    // The scroll-linked hero adds height when it hydrates. Re-align a direct
    // gallery link after the hero and gallery have both mounted.
    const frame = requestAnimationFrame(() => {
      document.getElementById(sections.invitations)?.scrollIntoView();
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Section
      id={sections.invitations}
      tone="inverse"
      spacing="none"
      className={styles.gallery}
      aria-labelledby="invitation-styles-title"
    >
      <Container className={styles.container}>
        <header className={styles.header}>
          <div>
            <h2 id="invitation-styles-title" className={styles.title}>
              {invitationStyles.title}
            </h2>
            <p className={styles.lead}>{invitationStyles.description}</p>
          </div>
          <OpenSampleButton mode="plan" variant="accent" size="lg" className={styles.create}>
            Create invitation
          </OpenSampleButton>
        </header>

        <div className={styles.showcase}>
          <figure className={styles.featured}>
            <div className={styles.stage}>
              <Image
                className={styles.photo}
                src={weddingInvitation.image}
                alt=""
                fill
                sizes="(min-width: 80rem) 736px, (min-width: 58rem) 60vw, 95vw"
              />
              <div className={styles.stageShade} />
              <div className={`scope-default ${styles.cover}`}>
                <div className={styles.coverPhoto}>
                  <Image
                    className={styles.photo}
                    src={weddingInvitation.image}
                    alt=""
                    fill
                    sizes="264px"
                  />
                </div>
                <div className={styles.coverDetails}>
                  <p className={styles.hostLine}>{weddingInvitation.hostLine}</p>
                  <p className={styles.coverName}>{weddingInvitation.title}</p>
                  <p className={styles.coverDate}>{weddingInvitation.date}</p>
                </div>
                <div className={styles.coverSchedule}>
                  <p>{weddingInvitation.scheduleTitle}</p>
                  <span>
                    {weddingInvitation.events[0].day}
                    <span>
                      {weddingInvitation.events[0].name} · {weddingInvitation.events[0].time}
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <figcaption className={styles.caption}>
              <div>
                <h3>{weddingInvitation.name}</h3>
                <p>{weddingInvitation.occasion}</p>
              </div>
              <Button
                variant="link"
                className={styles.previewLink}
                onClick={() => setInvitation(weddingInvitation)}
              >
                Open guest preview
              </Button>
            </figcaption>
          </figure>

          <div className={styles.other}>
            <h3>{invitationStyles.listHeading}</h3>
            <ul>
              {otherInvitations.map((sample) => (
                <li key={sample.name}>
                  <button
                    type="button"
                    className={styles.row}
                    aria-label={`Preview ${sample.name} invitation`}
                    onClick={() => setInvitation(sample)}
                  >
                    <span className={styles.thumb}>
                      <Image className={styles.photo} src={sample.image} alt="" fill sizes="67px" />
                    </span>
                    <span className={styles.rowCopy}>
                      <span>{sample.name}</span>
                      <span>{sample.occasion}</span>
                    </span>
                    <span className={styles.rowAction}>Preview</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      <GuestInvitationDialog invitation={invitation} onClose={() => setInvitation(null)} />
    </Section>
  );
}

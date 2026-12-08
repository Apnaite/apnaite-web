"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { Button, Dialog } from "@/components/ui";

import type { GuestInvitation } from "../invitation-gallery";
import styles from "./invitation-gallery.module.css";
import { SampleRsvpForm } from "./sample-dialog/sample-rsvp-form";

export function GuestInvitationDialog({
  invitation,
  onClose,
}: {
  invitation: GuestInvitation | null;
  onClose: () => void;
}) {
  const titleId = useId();

  return (
    <Dialog
      open={Boolean(invitation)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      aria-labelledby={invitation ? titleId : undefined}
      closeLabel="Close guest invitation"
      className={styles.dialog}
    >
      {invitation && <GuestInvitationContent invitation={invitation} titleId={titleId} />}
    </Dialog>
  );
}

function GuestInvitationContent({
  invitation,
  titleId,
}: {
  invitation: GuestInvitation;
  titleId: string;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const rsvpId = useId();

  return (
    <article className={styles.invitation}>
      <div className={styles.invitationPhoto}>
        <Image className={styles.photo} src={invitation.image} alt="" fill sizes="390px" />
      </div>
      <header className={styles.invitationHeader}>
        <p className={styles.hostLine}>{invitation.hostLine}</p>
        <h2 id={titleId}>{invitation.title}</h2>
        <p className={styles.invitationDate}>{invitation.date}</p>
      </header>

      <section className={styles.schedule}>
        <h3>{invitation.scheduleTitle}</h3>
        <ul>
          {invitation.events.map((event) => (
            <li key={event.name} className={styles.event}>
              <p className={styles.eventTime}>{event.day ?? event.time}</p>
              <div>
                <h4>{event.name}</h4>
                <p className={styles.eventPlace}>
                  {event.day && `${event.time} · `}
                  {event.place}
                </p>
                {event.attire && (
                  <p className={styles.dressCode}>
                    <Image src={event.attire.swatch} alt="" width={8} height={8} unoptimized />
                    Dress code · {event.attire.label}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {invitation.scheduleImage && (
          <div className={styles.schedulePhoto}>
            <Image
              className={styles.photo}
              src={invitation.scheduleImage}
              alt=""
              fill
              sizes="340px"
            />
          </div>
        )}
      </section>

      <section className={`scope-inverse ${styles.reply}`}>
        {invitation.closingImage && (
          <div className={styles.replyPhoto}>
            <Image
              className={styles.photo}
              src={invitation.closingImage}
              alt=""
              fill
              sizes="390px"
            />
          </div>
        )}
        <div className={styles.replyBody}>
          <h3>Will you join us?</h3>
          <p>Send one reply for your family.</p>
          <Button
            variant="accent"
            size="lg"
            fullWidth
            aria-expanded={replyOpen}
            aria-controls={rsvpId}
            onClick={() => setReplyOpen((open) => !open)}
          >
            RSVP for your family
          </Button>
          <Button
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(invitation.city)}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Find ${invitation.city} on Google Maps (opens in a new tab)`}
            variant="outline"
            size="lg"
            fullWidth
            className={styles.directions}
          >
            Get directions
          </Button>
        </div>
        <div id={rsvpId} hidden={!replyOpen} className={`scope-default ${styles.replyForm}`}>
          {replyOpen && <SampleRsvpForm functions={invitation.events} />}
        </div>
      </section>
    </article>
  );
}

"use client";

import { Link } from "@/components/ui/link";

import { bloomDesign, type BloomInvitation } from "../bloom/content";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { RosewaterCelebrations, RosewaterGallery } from "./celebrations";
import { rosewaterDesign, rosewaterSample } from "./content";
import { RosewaterCover, RosewaterFamily } from "./cover";
import { RosewaterPhotos, RosewaterVenue, RosewaterWishes } from "./guest-chapters";
import styles from "./invitation.module.css";

export function RosewaterInvitation({ saved }: { saved?: BloomInvitation } = {}) {
  const {
    payload,
    pending,
    unsupported,
    invitation: invite,
    isSample,
  } = useInvitationDetails(rosewaterSample, saved);
  const baseArt = rosewaterDesign.images;

  if (!invite) {
    return (
      <main className={styles.invitation}>
        <section className={styles.incomplete}>
          {pending ? (
            <p role="status">Opening your invitation…</p>
          ) : (
            <>
              <h1>
                {unsupported
                  ? "This invitation needs a newer browser."
                  : "This invitation link is incomplete."}
              </h1>
              <p>
                {unsupported
                  ? "Open the same link in an updated browser."
                  : "Ask the host to send the full invitation link."}
              </p>
              <a className={styles.action} href={rosewaterDesign.guest}>
                Open sample invitation
              </a>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className={styles.invitation}>
      <InvitationMusic design={rosewaterDesign.id} choice={invite.music} sample={isSample} />
      {isSample && (
        <header className={styles.header}>
          <Link className={styles.brand} href="/">
            Apnaite
          </Link>
          <Link className={styles.action} href={rosewaterDesign.editor}>
            Use this design <span aria-hidden>↗</span>
          </Link>
        </header>
      )}
      <div key={payload ?? "sample"} className={styles.folio}>
        <RosewaterCover invite={invite} baseArt={baseArt} />
        <RosewaterFamily invite={invite} baseArt={baseArt} isSample={isSample} />
        <RosewaterCelebrations invite={invite} baseArt={baseArt} />
        <RosewaterGallery baseArt={baseArt} album={invite.galleryUrl} isSample={isSample} />
        <RosewaterWishes invite={invite} baseArt={baseArt} isSample={isSample} />
        <RosewaterPhotos invite={invite} baseArt={baseArt} isSample={isSample} />
        <RosewaterVenue invite={invite} baseArt={baseArt} />
      </div>
      <footer className={styles.footer}>
        <p className={styles.salutation}>With love,</p>
        <p className={styles.names}>
          {invite.names[0]} &amp; {invite.names[1]}
        </p>
        {isSample && (
          <div className={styles.actions}>
            <Link className={styles.action} href={rosewaterDesign.editor}>
              Make this design yours
            </Link>
            <Link href={bloomDesign.guest}>View Bloom &amp; Brass</Link>
          </div>
        )}
        {!isSample && <Link href="/">Made with Apnaite</Link>}
      </footer>
    </main>
  );
}

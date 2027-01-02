"use client";

import { Link } from "@/components/ui/link";

import type { BloomInvitation } from "../bloom/content";
import { PaperJourney } from "../components/paper-journey";
import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { rosewaterDesign, rosewaterSample } from "./content";
import { RosewaterCover } from "./cover";
import styles from "./invitation.module.css";

export function RosewaterInvitation({
  saved,
  previewNav,
}: { saved?: BloomInvitation; previewNav?: React.ReactNode } = {}) {
  const {
    payload,
    pending,
    unsupported,
    invitation: invite,
    isSample,
  } = useInvitationDetails(rosewaterSample, saved);
  const framed = useIsInvitationFrame();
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
      {isSample && !framed && (
        <header className={styles.header}>
          {previewNav ?? (
            <>
              <Link className={styles.brand} href="/">
                Apnaite
              </Link>
              <Link className={styles.action} href={rosewaterDesign.editor}>
                Use this design <span aria-hidden>↗</span>
              </Link>
            </>
          )}
        </header>
      )}
      <PaperJourney
        key={payload ?? "sample"}
        design="rosewater"
        invitation={invite}
        sample={isSample}
      >
        {(reveal) => <RosewaterCover invite={invite} baseArt={baseArt} reveal={reveal} />}
      </PaperJourney>
    </main>
  );
}

"use client";

import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/ui/link";

import type { BloomInvitation } from "../bloom/content";
import { PaperJourney } from "../components/paper-journey";
import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";

import { rambaghDesign, rambaghSample } from "./content";
import { RambaghOpening } from "./opening";
import styles from "./invitation.module.css";

export function RambaghInvitation({
  saved,
  previewNav,
}: { saved?: BloomInvitation; previewNav?: React.ReactNode } = {}) {
  const {
    payload,
    pending,
    unsupported,
    invitation: invite,
    isSample,
  } = useInvitationDetails(rambaghSample, saved);
  const framed = useIsInvitationFrame();
  const baseArt = rambaghDesign.images;

  if (!invite) {
    return (
      <main className={styles.invitation}>
        <section className={styles.invalid}>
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
                  : "Ask the hosts for the full link."}
              </p>
              <a href={rambaghDesign.guest}>Open sample invitation</a>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className={styles.invitation}>
      <InvitationMusic design={rambaghDesign.id} choice={invite.music} sample={isSample} />
      {isSample && !framed && (
        <header className={styles.sampleHeader}>
          {previewNav ?? (
            <>
              <Link href="/" className={styles.sampleBrand}>
                Apnaite
              </Link>
              <Link href={rambaghDesign.editor} className={styles.sampleAction}>
                Use this design <ArrowUpRight size={14} aria-hidden />
              </Link>
            </>
          )}
        </header>
      )}
      <PaperJourney
        key={payload ?? "sample"}
        design="rambagh"
        invitation={invite}
        sample={isSample}
      >
        {(reveal) => <RambaghOpening invite={invite} baseArt={baseArt} reveal={reveal} />}
      </PaperJourney>
    </main>
  );
}

"use client";

import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/ui/link";

import type { BloomInvitation } from "../bloom/content";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";

import { RambaghCelebrations, RambaghGallery } from "./celebrations";
import { rambaghDesign, rambaghSample } from "./content";
import { RambaghPhotos, RambaghVenue, RambaghWishes } from "./guest-chapters";
import { RambaghFamily, RambaghOpening } from "./opening";
import styles from "./invitation.module.css";

export function RambaghInvitation({ saved }: { saved?: BloomInvitation } = {}) {
  const {
    payload,
    pending,
    unsupported,
    invitation: invite,
    isSample,
  } = useInvitationDetails(rambaghSample, saved);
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
      {isSample && (
        <header className={styles.sampleHeader}>
          <Link href="/" className={styles.sampleBrand}>
            Apnaite
          </Link>
          <Link href={rambaghDesign.editor} className={styles.sampleAction}>
            Use this design <ArrowUpRight size={14} aria-hidden />
          </Link>
        </header>
      )}
      <div key={payload ?? "sample"} className={styles.content}>
        <RambaghOpening invite={invite} baseArt={baseArt} />
        <RambaghFamily invite={invite} baseArt={baseArt} />
        <RambaghCelebrations invite={invite} baseArt={baseArt} />
        <RambaghGallery baseArt={baseArt} album={invite.galleryUrl} isSample={isSample} />
        <RambaghWishes invite={invite} baseArt={baseArt} isSample={isSample} />
        <RambaghPhotos invite={invite} baseArt={baseArt} isSample={isSample} />
        <RambaghVenue invite={invite} baseArt={baseArt} isSample={isSample} />
      </div>
      {isSample && (
        <footer className={styles.previewTools}>
          <Link href={rambaghDesign.editor}>Customize this invitation</Link>
          <nav aria-label="Other invitation designs">
            <Link href="/i/rosewater-folio">Rosewater Folio</Link>
            <Link href="/i/bloom-and-brass">Bloom &amp; Brass</Link>
          </nav>
        </footer>
      )}
    </main>
  );
}

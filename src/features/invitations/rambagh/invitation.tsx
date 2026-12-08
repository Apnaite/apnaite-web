"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { decodeBloomInvitation } from "../bloom/content";

import { RambaghCelebrations, RambaghGallery } from "./celebrations";
import { rambaghDesign, rambaghSample } from "./content";
import { RambaghPhotos, RambaghVenue, RambaghWishes } from "./guest-chapters";
import { RambaghFamily, RambaghOpening } from "./opening";
import styles from "./invitation.module.css";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function readDetails() {
  const prefix = "#details=";
  return window.location.hash.startsWith(prefix) ? window.location.hash.slice(prefix.length) : null;
}

export function RambaghInvitation() {
  const payload = useSyncExternalStore(subscribe, readDetails, () => null);
  const isSample = payload === null;
  const invite = isSample ? rambaghSample : decodeBloomInvitation(payload);
  const baseArt = rambaghDesign.images;

  if (!invite) {
    return (
      <main className={styles.invitation}>
        <section className={styles.invalid}>
          <h1>This invitation link is incomplete.</h1>
          <p>Ask the hosts for the full link.</p>
          <a href={rambaghDesign.guest}>Open sample invitation</a>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.invitation}>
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

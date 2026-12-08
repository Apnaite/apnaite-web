"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { bloomDesign, decodeBloomInvitation } from "../bloom/content";
import { RosewaterCelebrations, RosewaterGallery } from "./celebrations";
import { rosewaterDesign, rosewaterSample } from "./content";
import { RosewaterCover, RosewaterFamily } from "./cover";
import { RosewaterPhotos, RosewaterVenue, RosewaterWishes } from "./guest-chapters";
import styles from "./invitation.module.css";

function subscribeToFragment(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function readFragment() {
  const prefix = "#details=";
  return window.location.hash.startsWith(prefix) ? window.location.hash.slice(prefix.length) : null;
}

function noFragment() {
  return null;
}

export function RosewaterInvitation() {
  const fragment = useSyncExternalStore(subscribeToFragment, readFragment, noFragment);
  const isSample = fragment === null;
  const invite = isSample ? rosewaterSample : decodeBloomInvitation(fragment);
  const baseArt = rosewaterDesign.images;

  if (!invite) {
    return (
      <main className={styles.invitation}>
        <section className={styles.incomplete}>
          <h1>This invitation link is incomplete.</h1>
          <p>Ask the host to send the full invitation link.</p>
          <a className={styles.action} href={rosewaterDesign.guest}>
            Open sample invitation
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.invitation}>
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
      <div key={fragment ?? "sample"} className={styles.folio}>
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

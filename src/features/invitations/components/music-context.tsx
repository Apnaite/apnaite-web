"use client";

import { createContext, useContext, type ReactNode } from "react";
import { isAudioUrl, type AudioTrack } from "@/features/templates/catalogue";
import { legacyAudio } from "./music";

// Undefined is an old server. An empty list is an explicit decision to offer no tracks.
const MusicContext = createContext<AudioTrack[] | undefined>(undefined);

export function TemplateMusic({ value, children }: { value?: AudioTrack[]; children: ReactNode }) {
  return <MusicContext value={value}>{children}</MusicContext>;
}

export function useTemplateMusic(design: string) {
  const catalogue = useContext(MusicContext);
  const tracks = (catalogue ?? legacyAudio(design)).filter((track) => isAudioUrl(track.url));
  const recommended = tracks.find((track) => track.isDefault)?.slug ?? "none";
  function resolve(choice?: string) {
    if (choice && (choice === "none" || tracks.some((track) => track.slug === choice)))
      return choice;
    return recommended;
  }
  return { tracks, recommended, resolve };
}

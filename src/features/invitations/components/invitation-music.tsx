"use client";

import { Music2, Pause, Play } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import styles from "./invitation-music.module.css";

import { useIsEditorPreview, useParentMusic } from "./editor-preview";
import { startOnInvitationScroll } from "./start-music";
import { hasMusicCredits, type AudioTrack } from "@/features/templates/catalogue";
import type { MusicChoice } from "./music";
import { useTemplateMusic } from "./music-context";

type Props = {
  design: string;
  choice?: MusicChoice;
  sample?: boolean;
  inDialog?: boolean;
  musicSlot?: HTMLSpanElement | null;
};

export function InvitationMusic({ design, choice, sample, inDialog, musicSlot }: Props) {
  // The live editor already has an audition button beside the track picker.
  const editing = useIsEditorPreview();
  const parentMusic = useParentMusic();
  const { tracks, recommended } = useTemplateMusic(design);
  const track = tracks.find((item) => item.slug === (choice ?? recommended));
  if (editing || parentMusic || !track) return null;
  return (
    <div className={inDialog ? styles.preview : styles.floating} data-sample={sample || undefined}>
      <TrackPlayer key={track.slug} track={track} onScroll={!inDialog} musicSlot={musicSlot} />
    </div>
  );
}

export function TrackPlayer({
  track,
  previewRef,
  onScroll,
  musicSlot,
}: {
  track: AudioTrack;
  previewRef?: Ref<() => void>;
  onScroll?: boolean;
  musicSlot?: HTMLSpanElement | null;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const label = (playing ? "Pause" : "Play") + " music · " + track.title;

  useEffect(() => {
    const player = audio.current!;
    const stopListening = onScroll
      ? startOnInvitationScroll(player, () => setBlocked(true))
      : undefined;
    const pause = () => player.pause();
    const checkVisibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", checkVisibility);
    window.addEventListener("pagehide", pause);
    return () => {
      stopListening?.();
      pause();
      document.removeEventListener("visibilitychange", checkVisibility);
      window.removeEventListener("pagehide", pause);
    };
  }, [onScroll]);

  async function play() {
    const player = audio.current!;
    setFailed(false);
    setBlocked(false);
    try {
      if (player.error) player.load();
      await player.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  }

  useImperativeHandle(previewRef, () => play);

  function toggle() {
    const player = audio.current!;
    if (player.paused) void play();
    else player.pause();
  }

  const control = (
    <button
      type="button"
      className={styles.button}
      data-music-control
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {playing ? (
        <Pause size={17} fill="currentColor" aria-hidden />
      ) : previewRef || blocked ? (
        <Play size={17} fill="currentColor" aria-hidden />
      ) : (
        <Music2 size={19} aria-hidden />
      )}
    </button>
  );
  return (
    <>
      <audio
        ref={audio}
        src={track.url}
        loop
        preload="none"
        onPlay={() => {
          setPlaying(true);
          setBlocked(false);
        }}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      {control}
      {hasMusicCredits(track) && (
        <a
          className={styles.credits}
          href="/music/credits.txt"
          target="_blank"
          rel="noreferrer"
          aria-label="Music credits"
        >
          Credits
        </a>
      )}
      {/* A modal makes the rest of the document inert. Both controls share this one player. */}
      {musicSlot && createPortal(control, musicSlot)}
      {blocked && !failed && (
        <span role="status" className={styles.error}>
          Tap play for music
        </span>
      )}
      {failed && (
        <span role="status" className={styles.error}>
          Music unavailable. Tap to retry.
        </span>
      )}
    </>
  );
}

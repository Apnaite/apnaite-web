import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { availableAudio } from "@/features/templates/catalogue";
import { useTemplateMusic } from "./music-context";
import type { MusicChoice } from "./music";
import { TrackPlayer } from "./invitation-music";
import styles from "./invitation-music.module.css";

type Props = {
  design: string;
  choice?: MusicChoice;
  review?: boolean;
  musicSlot?: HTMLSpanElement | null;
  disabled?: boolean;
  onChange: (choice?: MusicChoice) => void | Promise<void>;
};

export function MusicPicker({ design, choice, review, musicSlot, disabled, onChange }: Props) {
  const { tracks, resolve } = useTemplateMusic(design);
  const playPreview = useRef<() => void>(null);
  const [pending, setPending] = useState<MusicChoice>();
  const value = resolve(pending ?? choice);
  const selected = tracks.find((track) => track.slug === value);
  const options = availableAudio(tracks);
  if (!options.length && !selected) return null;

  async function selectMusic(next: MusicChoice) {
    // Mount the new audio and play within the selection gesture, before the
    // review step awaits its updated invitation link.
    flushSync(() => setPending(next));
    playPreview.current?.();
    try {
      await onChange(next);
    } finally {
      setPending(undefined);
    }
  }

  return (
    <div className={styles.picker}>
      <label>
        Invitation music
        <select
          name="music"
          disabled={disabled}
          value={value}
          onChange={(event) => selectMusic(event.currentTarget.value)}
        >
          {selected && !selected.isVisible && !selected.isDefault && (
            <option disabled value={selected.slug}>
              {selected.title} · Saved choice
            </option>
          )}
          {options.map((track) => (
            <option key={track.slug} value={track.slug}>
              {track.title} · {Math.floor(track.durationSeconds / 60)}:
              {String(track.durationSeconds % 60).padStart(2, "0")}
              {track.isDefault ? " · Default" : ""}
            </option>
          ))}
          <option value="none">No music</option>
        </select>
      </label>
      {selected && (
        <TrackPlayer
          key={selected.slug}
          track={selected}
          previewRef={playPreview}
          onScroll={review}
          musicSlot={musicSlot}
        />
      )}
    </div>
  );
}

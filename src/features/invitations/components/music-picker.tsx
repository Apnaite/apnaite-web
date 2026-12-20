import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  calmTracks,
  defaultTrack,
  readMusic,
  tracks,
  weddingTracks,
  type MusicChoice,
} from "./music";
import { TrackPlayer } from "./invitation-music";
import styles from "./invitation-music.module.css";

type Props = {
  design: string;
  choice?: MusicChoice;
  review?: boolean;
  disabled?: boolean;
  onChange: (choice?: MusicChoice) => void | Promise<void>;
};

export function MusicPicker({ design, choice, review, disabled, onChange }: Props) {
  const recommended = defaultTrack(design);
  const playPreview = useRef<() => void>(null);
  const [pending, setPending] = useState<MusicChoice | "">();
  const value = pending ?? choice ?? "";
  const selected = value || recommended;

  async function selectMusic(next?: MusicChoice) {
    // Mount the new audio and play within the selection gesture, before the
    // review step awaits its updated invitation link.
    flushSync(() => setPending(next ?? ""));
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
          onChange={(event) => selectMusic(readMusic(event.currentTarget.value))}
        >
          <option value="">Design default · {tracks[recommended].split(" · ")[0]}</option>
          <option value="none">No music</option>
          <optgroup label="Wedding music">
            {Object.entries(weddingTracks).map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </optgroup>
          <optgroup label="Calm lo-fi">
            {Object.entries(calmTracks).map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      {selected !== "none" && (
        <TrackPlayer key={selected} track={selected} previewRef={playPreview} onScroll={review} />
      )}
    </div>
  );
}

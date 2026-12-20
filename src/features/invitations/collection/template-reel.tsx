"use client";

import { Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import { RecordDesignView } from "@/features/dashboard/record-view";
import { availableAudio, hasMusicCredits } from "@/features/templates/catalogue";
import { legacyAudio } from "../components/music";
import { CardCover } from "../two-page/cover";
import type { Item } from "./content";
import { ReelActions, TapSurface } from "./reel-actions";
import type { useShortlist } from "./use-shortlist";
import { useTemplateLikes } from "./use-template-likes";
import { useReelNavigation } from "./use-reel-navigation";
import styles from "./template-reel.module.css";

const previewVolume = 0.15;

type SoundProps = {
  item: Item;
  muted: boolean;
  setMuted: (value: boolean) => void;
};

function ReelMusic({
  item,
  muted,
  setMuted,
  video,
}: SoundProps & {
  video?: RefObject<HTMLVideoElement | null>;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const tracks = item.audioTracks ?? (item.kind === "animated" ? legacyAudio(item.design.id) : []);
  const track = availableAudio(tracks).find((t) => t.isDefault);
  const embedded = item.kind === "video" && item.audioTracks === undefined;

  useEffect(() => {
    const sound = audio.current;
    if (!sound || muted) return;
    const clip = video?.current;
    const controller = new AbortController();
    const { signal } = controller;
    sound.volume = previewVolume;
    const sync = () => {
      if (item.kind === "video" && clip && sound.duration) {
        const elapsed = clip.currentTime % sound.duration;
        if (Math.abs(elapsed - sound.currentTime) > 0.2) sound.currentTime = elapsed;
      }
    };
    const pause = () => sound.pause();
    const play = () => {
      if (document.hidden || clip?.paused) return;
      sync();
      void sound.play().catch((error) => {
        if (!signal.aborted && error.name !== "AbortError") setMuted(true);
      });
    };
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) pause();
        else if (!clip) play();
      },
      { signal },
    );
    sound.addEventListener("loadedmetadata", sync, { signal });
    clip?.addEventListener("playing", play, { signal });
    clip?.addEventListener("pause", pause, { signal });
    clip?.addEventListener("waiting", pause, { signal });
    clip?.addEventListener("seeked", sync, { signal });
    if (!clip || clip.readyState >= 3) play();
    return () => {
      controller.abort();
      pause();
    };
  }, [item.kind, muted, setMuted, video, track?.url]);

  if (!track && !embedded) return null;
  return (
    <>
      {track && <audio ref={audio} src={track.url} preload="none" loop />}
      <button
        type="button"
        className={styles.sound}
        data-music-control
        aria-label={(muted ? "Unmute " : "Mute ") + (item.kind === "video" ? "video" : "music")}
        title={track?.title}
        onClick={() => setMuted(!muted)}
      >
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
      {track && hasMusicCredits(track) && (
        <a className={styles.credit} href="/music/credits.txt" target="_blank" rel="noreferrer">
          {track.title} · Credits
        </a>
      )}
    </>
  );
}

function Clip({
  item,
  active,
  muted,
  setMuted,
  onLike,
}: {
  item: Exclude<Item, { kind: "paper" }>;
  active: boolean;
  onLike: () => void;
  muted: boolean;
  setMuted: (value: boolean) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const film = item.kind === "video";

  useEffect(() => {
    const player = video.current!;
    if (!active) return;
    let current = true;
    // New neighbours are poster-only until their first turn. Pause on exit,
    // leaving the last frame in place for the outgoing slide.
    player.volume = previewVolume;
    if (player.currentTime > 0) player.currentTime = 0;
    void player.play().catch((error) => {
      if (!current || error.name !== "NotAllowedError" || player.muted) return;
      player.muted = true;
      setMuted(true);
      void player.play().catch(() => {});
    });
    const pause = () => {
      if (document.hidden) player.pause();
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      current = false;
      player.pause();
      document.removeEventListener("visibilitychange", pause);
    };
  }, [active, setMuted]);

  return (
    <div className={styles.clip}>
      <video
        ref={video}
        src={item.design.video}
        poster={item.design.poster}
        playsInline
        muted={!active || !film || item.audioTracks !== undefined || muted}
        loop
        preload="none"
        aria-label={item.title + " preview"}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        onTimeUpdate={
          film
            ? (event) => {
                const player = event.currentTarget;
                if (player.duration) setProgress(player.currentTime / player.duration);
              }
            : undefined
        }
      />
      {active &&
        (failed ? (
          <span role="status" className={styles.error}>
            Preview unavailable
          </span>
        ) : (
          <>
            <TapSurface
              playing={playing}
              onLike={onLike}
              toggle={() => {
                const player = video.current!;
                if (player.paused) void player.play().catch(() => {});
                else player.pause();
              }}
            />
            <ReelMusic item={item} muted={muted} setMuted={setMuted} video={video} />
            {film && (
              <input
                className={styles.seek}
                aria-label="Seek video"
                type="range"
                min={0}
                max={1}
                style={{ backgroundSize: 100 * progress + "% 3px, 100% 3px" }}
                step={0.001}
                value={progress}
                onChange={(event) => {
                  const player = video.current!;
                  if (!player.duration) return;
                  player.currentTime = event.currentTarget.valueAsNumber * player.duration;
                  setProgress(event.currentTarget.valueAsNumber);
                }}
              />
            )}
          </>
        ))}
    </div>
  );
}

export function TemplateReel({
  items,
  start,
  onClose,
  shortlist,
}: {
  items: Item[];
  start: number;
  onClose: () => void;
  shortlist: ReturnType<typeof useShortlist>;
}) {
  const { dialog, viewport, position } = useReelNavigation(start, items.length);
  const [muted, setMuted] = useState(false);
  const likes = useTemplateLikes();
  const index = ((position % items.length) + items.length) % items.length;
  const item = items[index];
  const art = item.kind === "paper" ? item.design.artwork : item.design.poster;
  const like = () => likes.like(item.templateId);
  const saveError = shortlist.failed || shortlist.writeError;
  return (
    <dialog ref={dialog} className={styles.reel} aria-labelledby="preview-title" onCancel={onClose}>
      <div ref={viewport} className={styles.viewport}>
        <div className={styles.ambient} style={{ backgroundImage: "url(" + art + ")" }} />
        {(items.length > 1 ? [-1, 0, 1] : [0]).map((offset) => {
          const slide = items[(index + offset + items.length) % items.length];
          const active = offset === 0;
          return (
            <div
              className={styles.slide}
              key={position + offset}
              inert={!active}
              style={{ translate: "0 calc(" + offset * 100 + "% + var(--drag, 0px))" }}
            >
              <div className={styles.frame} data-kind={slide.kind}>
                {active && (
                  <button
                    className={styles.close}
                    type="button"
                    aria-label="Close preview"
                    onClick={onClose}
                  >
                    <X size={24} />
                  </button>
                )}
                {slide.kind === "paper" ? (
                  <>
                    <div className={styles.card}>
                      <CardCover
                        design={slide.design}
                        details={slide.design.sample}
                        titleAs="span"
                      />
                    </div>
                    {active && (
                      <>
                        <TapSurface onLike={like} />
                        <ReelMusic item={slide} muted={muted} setMuted={setMuted} />
                      </>
                    )}
                  </>
                ) : (
                  <Clip
                    item={slide}
                    active={active}
                    muted={muted}
                    setMuted={setMuted}
                    onLike={like}
                  />
                )}
                {active && (
                  <ReelActions
                    item={item}
                    art={art}
                    liked={likes.liked.includes(item.templateId)}
                    toggle={() => likes.toggle(item.templateId)}
                    shortlist={shortlist}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <RecordDesignView design={item.templateId} />
      {(likes.error || saveError) && (
        <div className={styles.error} role="alert">
          {likes.error || "Couldn’t update your shortlist."}
          <button type="button" onClick={likes.error ? likes.retry : shortlist.retry}>
            Retry
          </button>
        </div>
      )}
    </dialog>
  );
}

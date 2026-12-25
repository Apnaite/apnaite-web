"use client";

import { landingSource, track, templateAction, type TemplateAction } from "@/lib/analytics";
import { Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import { RecordDesignView } from "@/features/dashboard/record-view";
import { availableAudio } from "@/features/templates/catalogue";
import { legacyAudio } from "../components/music";
import { CardCover } from "../two-page/cover";
import type { Item } from "./content";
import { ReelActions, TapSurface } from "./reel-actions";
import type { useShortlist } from "./use-shortlist";
import type { useTemplateLikes } from "./use-template-likes";
import { useReelNavigation } from "./use-reel-navigation";
import styles from "./template-reel.module.css";

const previewVolume = 0.15;

type SoundProps = {
  item: Item;
  muted: boolean;
  setMuted: (value: boolean) => void;
};

function connectPlayer(
  sound: HTMLAudioElement,
  clip: HTMLVideoElement | null | undefined,
  url: string,
  id: string,
  film: boolean,
  setBlocked: (value: boolean) => void,
) {
  const controller = new AbortController();
  const { signal } = controller;
  // Reuse a single element across swipes so a browser can keep its playback
  // permission. A policy failure on one slide never changes the user's mute.
  if (sound.getAttribute("src") !== url) sound.src = url;
  else if (sound.dataset.templateId !== id) sound.currentTime = 0;
  sound.dataset.templateId = id;
  sound.volume = previewVolume;
  const sync = () => {
    if (film && clip && sound.duration) {
      const elapsed = clip.currentTime % sound.duration;
      if (Math.abs(elapsed - sound.currentTime) > 0.2) sound.currentTime = elapsed;
    }
  };
  const pause = () => sound.pause();
  const play = () => {
    if (document.hidden || clip?.paused || !sound.paused) return;
    sync();
    void sound.play().catch((error) => {
      if (!signal.aborted && error.name !== "AbortError") setBlocked(true);
    });
  };
  const retry = (event: Event) => {
    if (event.target instanceof Element && event.target.closest("[data-music-control]")) return;
    play();
  };
  for (const event of ["click", "touchend", "keydown"]) {
    document.addEventListener(event, retry, { signal, capture: true, passive: true });
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
      else play();
    },
    { signal },
  );
  sound.addEventListener("playing", () => setBlocked(false), { signal });
  sound.addEventListener("loadedmetadata", sync, { signal });
  clip?.addEventListener("play", play, { signal });
  clip?.addEventListener("playing", play, { signal });
  clip?.addEventListener("pause", pause, { signal });
  clip?.addEventListener("waiting", pause, { signal });
  clip?.addEventListener("seeked", sync, { signal });
  play();
  return () => {
    controller.abort();
    pause();
  };
}

function ReelMusic({
  item,
  muted,
  setMuted,
  video,
  audio,
}: SoundProps & {
  audio: RefObject<HTMLAudioElement | null>;
  video?: RefObject<HTMLVideoElement | null>;
}) {
  const [blocked, setBlocked] = useState(false);
  const tracks = item.audioTracks ?? (item.kind === "animated" ? legacyAudio(item.design.id) : []);
  const track = availableAudio(tracks).find((t) => t.isDefault);
  const embedded = item.kind === "video" && item.audioTracks === undefined;

  const url = track?.url;

  useEffect(() => {
    const sound = audio.current;
    if (!sound || !url || muted) return;
    const clip = video?.current;
    return connectPlayer(sound, clip, url, item.templateId, item.kind === "video", setBlocked);
  }, [audio, item.kind, item.templateId, muted, video, url]);

  if (!track && !embedded) return null;
  const silent = muted || blocked;
  return (
    <button
      type="button"
      className={styles.sound}
      data-music-control
      aria-label={(silent ? "Unmute " : "Mute ") + (item.kind === "video" ? "video" : "music")}
      title={track?.title}
      onClick={() => {
        if (blocked && !muted) {
          const player = audio.current;
          if (player && !video?.current?.paused) void player.play().catch(() => {});
        } else {
          setMuted(!muted);
        }
      }}
    >
      {silent ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  );
}

function Clip({
  item,
  active,
  muted,
  setMuted,
  onLike,
  audio,
}: {
  audio: RefObject<HTMLAudioElement | null>;
  item: Exclude<Item, { kind: "paper" }>;
  active: boolean;
  onLike: () => void;
  muted: boolean;
  setMuted: (value: boolean) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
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
      setBlocked(true);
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
  }, [active]);

  return (
    <div className={styles.clip}>
      <video
        ref={video}
        src={item.design.video}
        poster={item.design.poster}
        playsInline
        muted={!active || !film || item.audioTracks !== undefined || muted || blocked}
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
            <ReelMusic
              audio={audio}
              item={item}
              muted={muted || blocked}
              setMuted={(next) => {
                setBlocked(false);
                setMuted(next);
              }}
              video={video}
            />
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
  source,
  onClose,
  shortlist,
  likes,
}: {
  likes: ReturnType<typeof useTemplateLikes>;
  items: Item[];
  start: number;
  source?: TemplateAction["source"];
  onClose: () => void;
  shortlist: ReturnType<typeof useShortlist>;
}) {
  const { dialog, viewport, position } = useReelNavigation(start, items.length);
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const index = ((position % items.length) + items.length) % items.length;
  const item = items[index];
  const art = item.kind === "paper" ? item.design.artwork : item.design.poster;
  // Count a landing once. Swiping changes action metadata without consuming extra events.
  const entry = items[start];
  const landed = useRef(false);
  useEffect(() => {
    if (landed.current) return;
    landed.current = true;
    track("Opened Reel", templateAction(entry, source ?? landingSource(true)));
  }, [entry, source]);
  function context(): TemplateAction {
    return {
      ...templateAction(item, "reel"),
      reel_source: source ?? landingSource(true),
      entry_template_id: entry.templateId,
      entry_template_name: entry.title,
      entry_template_slug: entry.design.id,
      reel_position: index + 1,
    };
  }
  const like = () => likes.like(item.templateId, context());
  const saveError = shortlist.failed || shortlist.writeError;
  return (
    <dialog ref={dialog} className={styles.reel} aria-labelledby="preview-title" onCancel={onClose}>
      <audio ref={audio} loop preload="auto" />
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
                        <ReelMusic audio={audio} item={slide} muted={muted} setMuted={setMuted} />
                      </>
                    )}
                  </>
                ) : (
                  <Clip
                    audio={audio}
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
                    total={likes.count(item.templateId, item.likeCount)}
                    liked={likes.liked.includes(item.templateId)}
                    context={context}
                    toggle={() => likes.toggle(item.templateId, context())}
                    shortlist={shortlist}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <RecordDesignView slug={item.design.id} design={item.templateId} />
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

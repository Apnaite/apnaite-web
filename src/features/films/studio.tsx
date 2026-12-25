"use client";
import { track, templateAction } from "@/lib/analytics";
import { Link } from "@/components/ui/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Heart,
  Pencil,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Share2,
} from "lucide-react";
import { useMemo, useState, useRef, useEffect, useLayoutEffect } from "react";
import { Logo } from "@/components/brand/logo";
import { ownAudioEnabled } from "@/config/features";
import { routes } from "@/config/routes";
import { RecordDesignView } from "@/features/dashboard/record-view";
import { useDraft } from "@/features/dashboard/use-draft";
import type { CatalogueTemplate } from "@/features/templates/catalogue";
import {
  art,
  motionEvent,
  fonts,
  timeline,
  duration,
  validate,
  venue,
  type Draft,
  type Film,
  type FilmTrack,
  type EventInfo,
} from "./story";
import { LikeCount, likeDescription } from "@/features/invitations/collection/like-count";
import { useTemplateLikes } from "@/features/invitations/collection/use-template-likes";
import { useShortlist } from "@/features/invitations/collection/use-shortlist";
import { TemplateReel } from "@/features/invitations/collection/template-reel";
import { videoItems } from "./previews";
import { draw } from "./draw";
import { loadMotion, type PaintFilm } from "./motion/renderer";
import { collection, type MotionId } from "./motion/collection";
import s from "./studio.module.css";

const path = "/invitations/videos";
const stamp = (value: number) => "0:" + String(Math.floor(value)).padStart(2, "0");

function Header({ editing = false }) {
  return (
    <header className={s.header}>
      <Logo />
      <Link href={editing ? path : routes.catalogue("video_gallery")}>
        <ArrowLeft size={16} />
        {editing ? "Video invitations" : "All invitations"}
      </Link>
    </header>
  );
}

export function Gallery({ templates }: { templates: CatalogueTemplate[] }) {
  const [preview, setPreview] = useState<number>();
  const available = useMemo(
    () =>
      templates.flatMap((template) => {
        if (template.format !== "VIDEO") return [];
        const video = videoItems.find((item) => item.design.id === template.slug);
        return video
          ? [
              {
                ...video,
                templateId: template.id,
                title: template.title,
                audioTracks: template.audioTracks,
                likeCount: template.likeCount,
                starterLikes: template.starterLikes,
              },
            ]
          : [];
      }),
    [templates],
  );
  const shortlist = useShortlist(available);
  const likes = useTemplateLikes();
  return (
    <div className={s.page}>
      <Header />
      <div className={s.intro}>
        <h1>
          Video <em>invitations</em>
        </h1>
        <p>Watch a film, add your details and share it as an MP4.</p>
      </div>
      <section aria-label="Invitation films" className={s.gallery}>
        {available.map(({ templateId, title, design, likeCount, starterLikes }, index) => (
          <article key={templateId} className={s.card}>
            <button
              type="button"
              className={s.poster}
              data-clip={design.squareClip}
              style={{ backgroundImage: "url(" + design.poster + ")" }}
              aria-label={"Play " + title}
              onClick={() => setPreview(index)}
            >
              <span
                className={s.likes}
                title={likeDescription(likes.count(templateId, likeCount), starterLikes)}
              >
                <Heart
                  size={14}
                  aria-hidden
                  fill={likes.liked.includes(templateId) ? "currentColor" : "none"}
                />
                <LikeCount total={likes.count(templateId, likeCount)} />
              </span>
              <span className={s.duration}>{design.duration}</span>
              <span className={s.play}>
                <Play size={22} fill="currentColor" />
              </span>
              <span className={s.description}>{design.description}</span>
              <span className={s.title}>{title}</span>
            </button>
            <Link
              className={s.action}
              onClick={() =>
                track("Clicked Use", templateAction(available[index], "video_gallery"))
              }
              href={design.editor}
            >
              Use this video <ArrowUpRight size={17} />
            </Link>
          </article>
        ))}
        {!available.length && <p>No video invitations are available right now.</p>}
      </section>
      {preview !== undefined && (
        <TemplateReel
          source="video_gallery"
          shortlist={shortlist}
          likes={likes}
          items={available}
          start={preview}
          onClose={() => setPreview(undefined)}
        />
      )}
    </div>
  );
}

type Artwork = { images: HTMLImageElement[]; paint?: PaintFilm };
async function loadArt(film: Film): Promise<Artwork> {
  const images = film.motion
    ? []
    : film.shots.map((_, i) => {
        const img = new Image();
        img.src = art(film, i);
        return img;
      });
  const [paint] = await Promise.all([
    film.motion
      ? loadMotion(film.motion, {
          Path2D,
          createCanvas: () => document.createElement("canvas"),
          image: async (url) => {
            const image = new Image();
            image.src = url;
            await image.decode();
            return image;
          },
        })
      : undefined,
    ...images.map((img) => img.decode()),
    ...Object.entries(fonts).map(async ([family, url]) => {
      if (family === "FilmCinzel" && !film.motion) return;
      if (!Array.from(document.fonts).some((face) => face.family === family)) {
        const face = new FontFace(family, "url(/fonts/" + url + ".woff2)");
        document.fonts.add(await face.load());
      }
    }),
  ]);
  return { images, paint };
}

type TargetField =
  | "first"
  | "second"
  | "welcome"
  | "closing"
  | "parents"
  | "venue"
  | "date"
  | "time"
  | "city"
  | "occasion";
const labels: Record<TargetField, string> = {
  city: "City",
  occasion: "Occasion",
  first: "First name",
  second: "Second name",
  welcome: "Opening message",
  closing: "Closing message",
  parents: "Family names",
  venue: "Venue",
  date: "Date",
  time: "Time",
};

type Stop = [TargetField, number, number?, number?];
function motionStops(id: MotionId, scene: number): Stop[] {
  const [welcome, first, second, date, time, venue, city, closing] = collection[id].hotspots.map(
    (y) => y / 12.8,
  );
  switch (scene) {
    case 0:
      return [["welcome", welcome]];
    case 1:
      return first === second
        ? [
            ["first", first, 7, 43],
            ["second", second, 50, 43],
          ]
        : [
            ["first", first],
            ["second", second],
          ];
    case 2:
      return [
        ["date", date],
        ["time", time],
      ];
    case 3:
      return [
        ["venue", venue],
        ["city", city],
      ];
    default:
      return [["closing", closing]];
  }
}
function Player({
  film,
  draft,
  index,
  review,
  artwork,
  loadError,
  update,
  track,
  audition,
  select,
}: {
  film: Film;
  draft: Draft;
  index: number;
  review: boolean;
  artwork: Artwork | undefined;
  loadError: string;
  select: (i: number) => void;
  update: (patch: Partial<Draft>) => void;
  track?: string;
  audition: boolean;
}) {
  const box = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === box.current);
    const exit = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("keydown", exit);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("keydown", exit);
    };
  }, []);
  async function expand() {
    if (document.fullscreenElement === box.current) {
      await document.exitFullscreen();
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    try {
      await box.current!.requestFullscreen();
    } catch {
      setExpanded(true);
    }
  }
  const key = [index, review, draft.omitted.join(",")].join("/");
  return (
    <section className={s.player} ref={box} data-full={expanded} aria-label="Live video preview">
      <Playback
        key={key}
        film={film}
        draft={draft}
        index={index}
        review={review}
        artwork={artwork}
        update={update}
        track={track}
        audition={audition}
        muted={muted}
        toggleMute={() => setMuted(!muted)}
        expanded={expanded}
        expand={expand}
      />
      {expanded && !review && (
        <div className={s.switcher}>
          <button
            aria-label="Previous scene"
            disabled={index === 0}
            onClick={() => select(index - 1)}
          >
            <ArrowLeft size={18} />
          </button>
          <span>{film.shots[index].title}</span>
          <button
            aria-label="Next scene"
            disabled={index === film.shots.length - 1}
            onClick={() => select(index + 1)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      )}
      {loadError && <small role="alert">{loadError}</small>}
    </section>
  );
}
function Playback({
  film,
  draft,
  index,
  review,
  artwork,
  update,
  muted,
  toggleMute,
  expanded,
  expand,
  track,
  audition,
}: {
  film: Film;
  draft: Draft;
  index: number;
  review: boolean;
  artwork: Artwork | undefined;
  update: (patch: Partial<Draft>) => void;
  muted: boolean;
  toggleMute: () => void;
  expanded: boolean;
  expand: () => void;
  track?: string;
  audition: boolean;
}) {
  const sequence = timeline(film, draft);
  const scene = sequence.find((s) => s.index === index)!;
  const len = review ? duration(sequence) : scene.seconds;
  const offset = review ? 0 : scene.start;
  const startPlaying = audition && !!track;
  const [position, setPosition] = useState(startPlaying ? 0 : Math.min(2.1, len / 2));
  const [playing, setPlaying] = useState(startPlaying);
  const [editing, setEditing] = useState<TargetField | null>(null);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const elapsed = useRef(position);
  const at = position + offset;
  const active = sequence.find((s) => at < s.start + s.seconds) ?? sequence[sequence.length - 1];
  const i = active.index;
  const local = at - active.start;
  const eventIndex = film.motion
    ? motionEvent
    : active.kind === "intro" && film.portraitClips
      ? film.shots.findIndex((shot) => shot.kind === "event" && !shot.optional)
      : i;
  const info = draft.events[eventIndex];
  const syncToScore = film.portraitClips && review && track === "/music/judijodi.m4a";
  const [loaded, setLoaded] = useState<number | string | null>(null);
  // A single source keeps the decoder warm between consecutive scenes.
  const videoId = film.portraitClips ? "master" : film.clips?.[i];
  const sourceStart = film.portraitClips ? timeline(film, film.sample)[i].start : 0;
  // Seek into the frame, away from the preceding shot's final timestamp.
  const videoTime =
    sourceStart + (film.portraitClips ? (Math.floor(local * 24 + 1e-7) + 0.5) / 24 : local);
  const [hasPlayed, setHasPlayed] = useState(startPlaying);
  const jump = (time: number) => {
    const t = Math.min(len - 1 / 24, Math.max(0, time));
    elapsed.current = t;
    setPosition(t);
    setEditing(null);
    setHasPlayed(true);
    if (audio.current && track)
      audio.current.currentTime = (offset + t) % (audio.current.duration || Infinity);
  };
  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!hasPlayed || position >= len - 1 / 24) jump(0);
    setError("");
    setEditing(null);
    if (track && audio.current) {
      audio.current.currentTime = (offset + elapsed.current) % (audio.current.duration || Infinity);
      void audio.current.play().catch((e) => {
        if (e.name !== "AbortError") setError("Audio could not play.");
      });
    }
    setPlaying(true);
  }
  useLayoutEffect(() => {
    const v = clip.current;
    if (!v || loaded !== videoId) return;
    if (Math.abs(v.currentTime - videoTime) > (playing ? 0.13 : 0.005)) v.currentTime = videoTime;
    if (playing && v.paused) void v.play().catch(() => {});
  }, [videoTime, videoId, loaded, playing]);
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !artwork) return;
    if (artwork.paint) {
      artwork.paint(ctx, draft, at);
      return;
    }
    const paint = () => {
      const frames: CanvasImageSource[] = artwork.images.slice();
      const source = clip.current;
      if (
        source &&
        loaded === videoId &&
        source.readyState >= 2 &&
        (!film.portraitClips ||
          (!source.seeking &&
            source.currentTime >= sourceStart &&
            source.currentTime < sourceStart + active.seconds))
      ) {
        frames[i] = source;
      }
      draw(ctx, film, draft, sequence, frames, at);
    };
    paint();
    const v = clip.current;
    v?.addEventListener("seeked", paint);
    return () => v?.removeEventListener("seeked", paint);
  });
  useEffect(() => {
    const sound = audio.current!;
    if (!playing) {
      sound.pause();
      clip.current?.pause();
      return;
    }
    if (track && sound.paused) {
      void sound.play().catch((error) => {
        if (error.name !== "AbortError") {
          setPlaying(false);
          setError("Audio could not play. Press play to retry.");
        }
      });
    }
    const base = elapsed.current;
    // Match the export frame rate on high-refresh screens.
    const fps = film.motion ? 30 : film.portraitClips ? 24 : 0;
    let start: number | undefined;
    let frame = 0;
    const tick = (now: number) => {
      start ??= now;
      // Keep cuts on the music even when the browser buffers during review.
      const clock =
        syncToScore && !sound.paused ? sound.currentTime : base + Math.max(0, now - start) / 1000;
      const t = Math.min(len, clock);
      sound.volume = Math.max(0, Math.min(1, (len - t) / 1.15));
      if (t >= len) {
        elapsed.current = 0;
        setPosition(Math.min(2.1, len / 2));
        setPlaying(false);
        setHasPlayed(false);
        return;
      }
      if (!fps || Math.floor(t * fps) !== Math.floor(elapsed.current * fps)) {
        setPosition(t);
      }
      elapsed.current = t;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sound.pause();
    };
  }, [len, playing, film.portraitClips, film.motion, syncToScore, track]);
  const stops: Stop[] = film.motion
    ? motionStops(film.motion, i)
    : active.kind === "names"
      ? [
          ["first", 68],
          ["second", 83],
        ]
      : active.kind === "event"
        ? [
            ["date", 77, 8, 51],
            ["time", 77, 59, 33],
            ["venue", 85],
          ]
        : active.kind === "parents"
          ? [["parents", 79]]
          : active.kind === "intro"
            ? film.portraitClips
              ? [
                  ["welcome", 68],
                  ["date", 89],
                ]
              : [["welcome", 68]]
            : [["closing", 68]];
  function edit(field: TargetField) {
    setPlaying(false);
    jump(active.start - offset + Math.min(active.seconds / 2, 2.1));
    setEditing(field);
  }
  const value = editing
    ? editing === "venue"
      ? venue(film, draft, eventIndex)
      : editing === "time" || editing === "date"
        ? info[editing]
        : draft[editing]
    : "";
  function change(value: string) {
    if (!editing) return;
    if (editing === "venue" || editing === "date" || editing === "time")
      update({
        events: {
          ...draft.events,
          [eventIndex]: {
            ...info,
            [editing]: value,
            ...(editing === "venue" ? { same: false } : {}),
          },
        },
      });
    else update({ [editing]: value });
  }
  return (
    <>
      <div className={s.frame}>
        <canvas
          ref={canvas}
          width={720}
          height={1280}
          aria-label={active.title}
          style={{ backgroundImage: "url(" + art(film, i) + ")" }}
        />
        {videoId !== undefined && (
          <video
            hidden
            key={videoId}
            ref={clip}
            src={"/films/" + film.slug + "-" + videoId + ".mp4"}
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setLoaded(videoId)}
            onError={() => setError("Could not play this clip.")}
          />
        )}
        {stops.map(([field, top, left = 8, width = 84]) => (
          <button
            key={field}
            className={s.hotspot}
            style={{ top: top + "%", left: left + "%", width: width + "%" }}
            title={"Edit " + labels[field]}
            aria-label={"Edit " + labels[field] + " on video"}
            onClick={() => edit(field)}
          >
            <Pencil size={14} />
          </button>
        ))}
        {editing && (
          <form
            className={s.inline}
            onSubmit={(e) => {
              e.preventDefault();
              setEditing(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setEditing(null);
            }}
          >
            <label>
              {labels[editing]}
              <input
                key={editing}
                autoFocus
                type={editing === "date" || editing === "time" ? editing : "text"}
                maxLength={
                  editing === "city"
                    ? 30
                    : editing === "venue"
                      ? 58
                      : editing === "first" || editing === "second"
                        ? 22
                        : 48
                }
                value={value ?? ""}
                onFocus={(e) => {
                  if (e.currentTarget.type === "text") e.currentTarget.select();
                }}
                onChange={(e) => change(e.target.value)}
              />
            </label>
            <button type="submit" aria-label="Done editing">
              <Check size={19} />
            </button>
          </form>
        )}
      </div>
      <audio loop={!syncToScore} ref={audio} muted={muted} preload="metadata" src={track} />
      <div className={s.controls}>
        <button
          disabled={!artwork}
          onClick={toggle}
          aria-label={playing ? "Pause" : review ? "Play film" : "Play scene"}
        >
          {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
        </button>
        <input
          type="range"
          aria-label="Seek video"
          min="0"
          max={len}
          step="0.01"
          value={position}
          onChange={(e) => {
            setPlaying(false);
            jump(+e.target.value);
          }}
        />
        <span>
          {stamp(position)} / {stamp(len)}
        </span>
        <button onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button aria-label={expanded ? "Exit full screen" : "Full screen"} onClick={expand}>
          {expanded ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
      </div>
      {error && <small role="alert">{error}</small>}
    </>
  );
}
function Export({
  film,
  templateId,
  draft,
  song,
  save,
}: {
  film: Film;
  templateId: string;
  draft: Draft;
  song?: File;
  save: () => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [output, setOutput] = useState<{ url: string; file: File } | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      controller.current?.abort();
      if (output) URL.revokeObjectURL(output.url);
    },
    [output],
  );
  const videoProperties = {
    source: "video_editor",
    template_id: templateId,
    template_slug: film.slug,
    template_name: film.name,
    template_type: "video",
  } as const;
  async function generate() {
    track("Started Video Export", videoProperties);
    let completed = false;
    setBusy(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    try {
      if (!(await save())) {
        setError("We couldn’t save your film details. Please try again.");
        return;
      }
      if (abort.signal.aborted) return;
      const json = JSON.stringify({ templateId, slug: film.slug, draft });
      let form: FormData | undefined;
      if (song) {
        const decoder = new OfflineAudioContext(1, 1, 32000);
        const decoded = await decoder.decodeAudioData(await song.arrayBuffer());
        const count = Math.floor(32000 * duration(timeline(film, draft)));
        const pcm = new Int16Array(count);
        const data = decoded.getChannelData(0);
        if (decoded.numberOfChannels > 1) {
          const right = decoded.getChannelData(1);
          for (let k = 0; k < data.length; k++) data[k] = (data[k] + right[k]) / 2;
        }
        for (let k = 0; k < count; k++)
          pcm[k] = Math.max(-32767, Math.min(32767, data[k % data.length] * 32767));
        form = new FormData();
        form.set("details", json);
        form.set("sound", new Blob([pcm]));
      }
      const response = await fetch(path + "/export", {
        method: "POST",
        signal: abort.signal,
        headers: form ? undefined : { "Content-Type": "application/json" },
        body: form ?? json,
      });
      if (response.status === 429) {
        setError("Another film is rendering. Try again shortly.");
        return;
      }
      if (response.status === 400 && !song) {
        setError(
          "Check your film details and soundtrack. Refresh to see the latest music choices.",
        );
        return;
      }
      if (!response.ok) throw Error();
      const file = new File([await response.blob()], film.slug + ".mp4", {
        type: "video/mp4",
      });
      if (!abort.signal.aborted) {
        setOutput({ file, url: URL.createObjectURL(file) });
        completed = true;
        track("Exported Video", videoProperties);
      }
    } catch {
      if (!abort.signal.aborted) setError("Could not prepare your video. Please retry.");
    } finally {
      if (!completed && !abort.signal.aborted) track("Failed Video Export", videoProperties);
      setBusy(false);
    }
  }
  const issue = validate(film, draft);
  return (
    <div className={s.export}>
      {issue && <p role="alert">{issue}</p>}
      {output ? (
        <>
          <a
            className={s.action}
            onClick={() => track("Clicked Video Download", videoProperties)}
            download={output.file.name}
            href={output.url}
          >
            <Download size={17} />
            Download MP4
          </a>
          {navigator.canShare?.({ files: [output.file] }) && (
            <button
              className={s.secondary}
              onClick={async () => {
                try {
                  await navigator.share({ files: [output.file] });
                  track("Shared Video", videoProperties);
                } catch {
                  setError("You can also share the downloaded file.");
                }
              }}
            >
              <Share2 size={16} />
              Share
            </button>
          )}
        </>
      ) : (
        <button className={s.action} disabled={busy || !!issue} onClick={generate}>
          {busy ? "Preparing your video…" : "Create MP4"}
          <ArrowRight size={16} />
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

/** Incomplete fields are valid while editing. Only persist fields the editor actually owns. */
function readFilmDraft(film: Film, tracks: FilmTrack[], value: unknown): Draft | null {
  if (!value || typeof value !== "object") return null;
  const { first, second, welcome, closing, parents, music, omitted, events, city, occasion } =
    value as Partial<Draft>;
  if (
    (film.motion && (typeof city !== "string" || typeof occasion !== "string")) ||
    typeof first !== "string" ||
    typeof second !== "string" ||
    typeof welcome !== "string" ||
    typeof closing !== "string" ||
    (parents !== undefined && typeof parents !== "string") ||
    typeof music !== "string" ||
    !Array.isArray(omitted) ||
    omitted.some((i) => !Number.isInteger(i) || !film.shots[i]?.optional) ||
    !events ||
    typeof events !== "object"
  )
    return null;
  const details: Draft["events"] = {};
  for (const [i, shot] of film.shots.entries()) {
    if (shot.kind !== "event") continue;
    const info = events[i];
    if (
      !info ||
      typeof info.date !== "string" ||
      typeof info.time !== "string" ||
      typeof info.venue !== "string" ||
      typeof info.same !== "boolean"
    )
      return null;
    const { date, time, venue, same } = info;
    details[i] = { date, time, venue, same };
  }
  // Retired tracks should not make a host lose the rest of their saved film.
  const selected =
    music === "silent" || tracks.some((t) => t.slug === music) ? music : film.sample.music;
  return {
    first,
    second,
    welcome,
    parents,
    closing,
    music: selected,
    omitted,
    events: details,
    ...(film.motion ? { city, occasion } : {}),
  };
}

export function Studio({
  film,
  templateId,
  tracks,
}: {
  film: Film;
  templateId: string;
  tracks: FilmTrack[];
}) {
  const [artwork, setArtwork] = useState<Artwork>();
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let alive = true;
    loadArt(film)
      .then((imgs) => {
        if (alive) setArtwork(imgs);
      })
      .catch(() => {
        if (alive) setLoadError("Could not load the scenes. Refresh to retry.");
      });
    return () => {
      alive = false;
    };
  }, [film]);
  const [draft, setDraft] = useState<Draft>(film.sample);
  const [index, setScene] = useState(1);
  const [audition, setAudition] = useState(false);
  function setIndex(next: number) {
    setScene(next);
    setAudition(false);
  }
  const [revision, setRevision] = useState(0);
  const [song, setSong] = useState<{ url: string; file: File }>();
  const track = song?.url ?? tracks.find((t) => t.slug === draft.music)?.url;
  useEffect(
    () => () => {
      if (song) URL.revokeObjectURL(song.url);
    },
    [song],
  );
  const [legacy, setLegacy] = useState<{ raw: string; draft: Draft }>();
  const imported = useRef<string | undefined>(undefined);
  const key = "apnaite:films:v1:" + film.slug;
  const store = useDraft({
    templateId,
    enabled: true,
    value: draft,
    title: [draft.first.trim(), draft.second.trim()].filter(Boolean).join(" & ") || film.name,
    read: (details) => readFilmDraft(film, tracks, details),
    onRestore: setDraft,
    onSaved() {
      if (!imported.current) return;
      try {
        // Another tab may have changed the original while this save was running.
        if (localStorage.getItem(key) === imported.current) localStorage.removeItem(key);
        imported.current = undefined;
      } catch {
        // Storage can be disabled independently of account saves.
      }
    },
  });
  const review = index === film.shots.length;
  const shot = film.shots[index];
  const skipped = draft.omitted.includes(index);
  const line = timeline(film, draft);
  const end = film.shots.length - 1;
  const order = [1, ...film.shots.map((_, i) => i).slice(2, end), 0, end, end + 1];
  const active = order.indexOf(index);
  useEffect(() => {
    // Old browser drafts have no owner. Offer a one-time import only for an empty editor.
    if (store.status !== "ready" || store.hasDraft || draft !== film.sample) return;
    const restore = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const previous = readFilmDraft(film, tracks, JSON.parse(raw));
          if (previous && JSON.stringify(previous) !== JSON.stringify(film.sample))
            setLegacy({ raw, draft: previous });
        }
      } catch {
        /* Editing also works with local storage disabled. */
      }
    });
    return () => cancelAnimationFrame(restore);
  }, [key, film, tracks, draft, store.status, store.hasDraft]);
  function update(patch: Partial<Draft>) {
    setLegacy(undefined);
    setDraft((current) => ({ ...current, ...patch }));
    setRevision((v) => v + 1);
  }
  const eventIndex = film.motion ? motionEvent : index;
  const info = draft.events[eventIndex];
  function editEvent(patch: Partial<EventInfo>) {
    update({ events: { ...draft.events, [eventIndex]: { ...info, ...patch } } });
  }
  const playerDraft = skipped
    ? { ...draft, omitted: draft.omitted.filter((i) => i !== index) }
    : draft;
  const textField = (
    label: string,
    field: "parents" | "welcome" | "closing" | "first" | "second" | "occasion" | "city",
    maxLength: number,
  ) => (
    <label>
      {label}
      <input
        maxLength={maxLength}
        value={draft[field] ?? ""}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => update({ [field]: e.target.value })}
      />
    </label>
  );
  if (store.status === "off") {
    return (
      <div className={s.page}>
        <Header editing />
        {store.loadFailed ? (
          <p role="alert">
            We couldn’t load your draft.{" "}
            <button className="underline" onClick={() => window.location.reload()}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status">Loading your film…</p>
        )}
      </div>
    );
  }
  return (
    <div className={s.page}>
      <Header editing />
      <RecordDesignView slug={film.slug} design={templateId} />
      <div className={s.studio}>
        <div className={s.sheet}>
          <div className={s.eyebrow}>
            {film.name}{" "}
            <span>
              {Math.round(duration(line) * 10) / 10} sec · {line.length} scenes
            </span>
          </div>
          <h1>{review ? "Review your film" : shot.kind === "names" ? "Your names" : shot.title}</h1>
          {legacy && store.status === "ready" && !store.hasDraft && (
            <button
              type="button"
              className={s.secondary}
              onClick={() => {
                imported.current = legacy.raw;
                update(legacy.draft);
              }}
            >
              Import this browser’s draft to my dashboard
            </button>
          )}
          <nav aria-label="Edit scenes" className={s.rail} data-many={!!film.clips}>
            {film.shots.map((item, i) => (
              <button
                key={item.title}
                aria-current={index === i ? "step" : undefined}
                data-skipped={draft.omitted.includes(i)}
                onClick={() => setIndex(i)}
              >
                <span style={{ backgroundImage: "url(" + art(film, i) + ")" }} />
                {item.title}
                {draft.omitted.includes(i) && <span className="sr-only"> skipped</span>}
              </button>
            ))}
          </nav>
          <div className={s.fields} key={index}>
            {review ? (
              <>
                <label>
                  Soundtrack
                  <select
                    value={song ? "custom" : draft.music}
                    onChange={(e) => {
                      setSong(undefined);
                      setAudition(true);
                      update({ music: e.target.value });
                    }}
                  >
                    {song && <option value="custom">{song.file.name}</option>}
                    {tracks.map(({ slug, title, isDefault }) => (
                      <option key={slug} value={slug}>
                        {title}
                        {isDefault ? " · Default" : ""}
                      </option>
                    ))}
                    <option value="silent">No music</option>
                  </select>
                </label>
                <p>
                  Check the names, dates and places before exporting. Select any scene to edit it.
                </p>
                {ownAudioEnabled && (
                  <label className={s.upload}>
                    Use my audio for this session
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp4,audio/wav"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 20 * 1024 * 1024) {
                          e.target.value = "";
                          window.alert("Choose an audio file under 20 MB.");
                          return;
                        }
                        setSong({ url: URL.createObjectURL(file), file });
                        setAudition(true);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
                <Export
                  key={(song?.url ?? "") + revision}
                  film={film}
                  templateId={templateId}
                  save={store.flush}
                  draft={draft}
                  song={song?.file}
                />
              </>
            ) : (
              <>
                {shot.kind === "names" && (
                  <>
                    <div className={s.pair}>
                      {textField("First name", "first", 22)}
                      {textField("Second name", "second", 22)}
                    </div>
                    {film.motion && textField("Occasion", "occasion", 26)}
                    <p>
                      Click the names in the video to edit them. They’ll also appear in the finale.
                    </p>
                  </>
                )}
                {shot.kind === "parents" && !skipped && textField("Family names", "parents", 48)}
                {shot.kind === "intro" && textField("Opening message", "welcome", 48)}
                {shot.kind === "end" && textField("Closing message", "closing", 48)}
                {shot.optional && (
                  <label className={s.check}>
                    <input
                      type="checkbox"
                      checked={!skipped}
                      onChange={() =>
                        update({
                          omitted: skipped
                            ? draft.omitted.filter((i) => i !== index)
                            : [...draft.omitted, index],
                        })
                      }
                    />
                    Include {shot.title} in my film
                  </label>
                )}
                {skipped ? (
                  <p>This scene will be skipped. Your details are saved if you add it back.</p>
                ) : (
                  info &&
                  (shot.kind === "event" || shot.kind === "place") && (
                    <>
                      {shot.kind === "event" && (
                        <div className={s.pair}>
                          <label>
                            Date
                            <input
                              type="date"
                              value={info.date}
                              onChange={(e) => editEvent({ date: e.target.value })}
                            />
                          </label>
                          <label>
                            Time
                            <input
                              type="time"
                              value={info.time}
                              onChange={(e) => editEvent({ time: e.target.value })}
                            />
                          </label>
                        </div>
                      )}
                      {shot.optional && (
                        <label className={s.check}>
                          <input
                            type="checkbox"
                            checked={info.same}
                            onChange={() => editEvent({ same: !info.same })}
                          />
                          Same venue as the wedding
                        </label>
                      )}
                      {!info.same && (!film.motion || shot.kind === "place") && (
                        <label>
                          Venue
                          <input
                            value={info.venue}
                            maxLength={58}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => editEvent({ venue: e.target.value })}
                          />
                        </label>
                      )}
                      {shot.kind === "place" && textField("City", "city", 30)}
                    </>
                  )
                )}
              </>
            )}
          </div>
          <div className={s.steps}>
            {active > 0 && (
              <button className={s.secondary} onClick={() => setIndex(order[active - 1])}>
                <ArrowLeft size={16} />
                Back
              </button>
            )}
            {!review && (
              <button className={s.action} onClick={() => setIndex(order[active + 1])}>
                {index === end ? "Music & review" : "Next · " + film.shots[order[active + 1]].title}
                <ArrowRight size={16} />
              </button>
            )}
            {!review && index !== end && (
              <button className={s.secondary} onClick={() => setIndex(end + 1)}>
                Review film
              </button>
            )}
          </div>
          <div className={s.foot}>
            <span role="status">
              {(store.status === "saved" || store.status === "restored") && (
                <>
                  <Check size={14} />
                  <Link href={routes.dashboard + "#drafts"} className="underline">
                    Saved in drafts
                  </Link>
                </>
              )}
              {store.status === "saving" && "Saving draft…"}
              {store.status === "failed" && (
                <button onClick={() => void store.flush()}>Save failed. Retry</button>
              )}
            </span>
            <button
              disabled={store.status === "saving"}
              onClick={() => {
                if (window.confirm("Replace your edits with the sample details?")) {
                  setSong(undefined);
                  imported.current = undefined;
                  update(film.sample);
                  void store.discard(film.sample);
                  setIndex(1);
                }
              }}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </div>
        <Player
          key={track ?? "silent"}
          artwork={artwork}
          select={setIndex}
          loadError={loadError}
          update={update}
          track={track}
          audition={audition}
          film={film}
          draft={playerDraft}
          index={review ? 0 : index}
          review={review}
        />
      </div>
    </div>
  );
}

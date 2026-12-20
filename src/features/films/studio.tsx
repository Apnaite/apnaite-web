"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Pencil,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Logo } from "@/components/brand/logo";
import {
  art,
  films,
  fonts,
  timeline,
  duration,
  scores,
  validate,
  venue,
  type Draft,
  type Film,
  type Music,
  type EventInfo,
} from "./story";
import { draw } from "./draw";
import s from "./studio.module.css";

const path = "/invitations/videos";
const watch = (f: Film) => path + "?film=" + f.slug;
const stamp = (value: number) => "0:" + String(Math.floor(value)).padStart(2, "0");

function Header({ editing = false }) {
  return (
    <header className={s.header}>
      <Logo />
      <Link href={editing ? path : "/invitations/all"}>
        <ArrowLeft size={16} />
        {editing ? "Video invitations" : "All invitations"}
      </Link>
    </header>
  );
}

function Poster({ film: f }: { film: Film }) {
  const dialog = useRef<HTMLDialogElement>(null),
    video = useRef<HTMLVideoElement>(null);
  return (
    <article className={s.card}>
      <button
        className={s.poster}
        data-clip={!!f.clips && !f.portraitClips}
        style={{ backgroundImage: "url(" + art(f, 1) + ")" }}
        aria-label={"Play " + f.name}
        onClick={() => {
          dialog.current?.showModal();
          void video.current?.play().catch(() => {});
        }}
      >
        <span className={s.duration}>{stamp(duration(timeline(f, f.sample)))}</span>
        <span className={s.play}>
          <Play size={22} fill="currentColor" />
        </span>
        <span className={s.description}>{f.description}</span>
        <span className={s.title}>{f.name}</span>
      </button>
      <Link className={s.action} href={watch(f)}>
        Use this video <ArrowUpRight size={17} />
      </Link>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-label={f.name}
        onClose={() => video.current?.pause()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <button
            aria-label="Close sample"
            className={s.close}
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
          <video
            ref={video}
            controls
            playsInline
            loop
            preload="none"
            poster={art(f, 1)}
            src={"/films/" + f.slug + ".mp4"}
          />
          <Link className={s.action} href={watch(f)} onClick={() => dialog.current?.close()}>
            Use this video <ArrowRight size={17} />
          </Link>
        </div>
      </dialog>
    </article>
  );
}

export function Gallery() {
  return (
    <div className={s.page}>
      <Header />
      <div className={s.intro}>
        <h1>
          Video <em>invitations</em>
        </h1>
        <p>Watch a film, add your details and share it as an MP4.</p>
      </div>
      <section aria-label="Wedding films" className={s.gallery}>
        {films.map((f) => (
          <Poster key={f.slug} film={f} />
        ))}
      </section>
    </div>
  );
}

async function loadArt(film: Film) {
  const images = film.shots.map((_, i) => {
    const img = new Image();
    img.src = art(film, i);
    return img;
  });
  await Promise.all([
    ...images.map((img) => img.decode()),
    ...Object.entries(fonts).map(async ([family, url]) => {
      if (!Array.from(document.fonts).some((face) => face.family === family)) {
        const face = new FontFace(family, "url(/fonts/" + url + ".woff2)");
        document.fonts.add(await face.load());
      }
    }),
  ]);
  return images;
}

type TargetField =
  "first" | "second" | "welcome" | "closing" | "parents" | "venue" | "date" | "time";
const labels: Record<TargetField, string> = {
  first: "First name",
  second: "Second name",
  welcome: "Opening message",
  closing: "Closing message",
  parents: "Family names",
  venue: "Venue",
  date: "Date",
  time: "Time",
};

function Player({
  film,
  draft,
  index,
  review,
  images,
  loadError,
  update,
  song,
  select,
}: {
  film: Film;
  draft: Draft;
  index: number;
  review: boolean;
  images: HTMLImageElement[];
  loadError: string;
  select: (i: number) => void;
  update: (patch: Partial<Draft>) => void;
  song?: string;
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
  const key = [index, review, draft.omitted.join(","), draft.music, song].join("/");
  return (
    <section className={s.player} ref={box} data-full={expanded} aria-label="Live video preview">
      <Playback
        key={key}
        film={film}
        draft={draft}
        index={index}
        review={review}
        images={images}
        update={update}
        song={song}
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
  images,
  update,
  muted,
  toggleMute,
  expanded,
  expand,
  song,
}: {
  film: Film;
  draft: Draft;
  index: number;
  review: boolean;
  images: HTMLImageElement[];
  update: (patch: Partial<Draft>) => void;
  muted: boolean;
  toggleMute: () => void;
  expanded: boolean;
  expand: () => void;
  song?: string;
}) {
  const sequence = timeline(film, draft);
  const scene = sequence.find((s) => s.index === index)!;
  const len = review ? duration(sequence) : scene.seconds;
  const offset = review ? 0 : scene.start;
  const [position, setPosition] = useState(Math.min(2.1, len / 2));
  const [playing, setPlaying] = useState(false);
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
  const eventIndex =
    active.kind === "intro" && film.portraitClips
      ? film.shots.findIndex((shot) => shot.kind === "event" && !shot.optional)
      : i;
  const info = draft.events[eventIndex];
  const track =
    song ??
    (draft.music === "silent"
      ? undefined
      : draft.music === "judijodi"
        ? "/films/siya-ram.mp4"
        : "/films/" + draft.music + ".m4a");
  const [loaded, setLoaded] = useState<number | string | null>(null);
  // A single source keeps the decoder warm between consecutive scenes.
  const videoId = film.portraitClips ? "master" : film.clips?.[i];
  const sourceStart = film.portraitClips ? timeline(film, film.sample)[i].start : 0;
  // Seek into the frame, away from the preceding shot's final timestamp.
  const videoTime =
    sourceStart + (film.portraitClips ? (Math.floor(local * 24 + 1e-7) + 0.5) / 24 : local);
  const [hasPlayed, setHasPlayed] = useState(false);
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
    if (!ctx || !images.length) return;
    const paint = () => {
      const frames: CanvasImageSource[] = images.slice();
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
    const start = performance.now(),
      base = elapsed.current;
    let frame = 0;
    const tick = (now: number) => {
      // Keep cuts on the music even when the browser buffers during review.
      const clock =
        film.portraitClips && review && !song && draft.music === "judijodi" && !sound.paused
          ? sound.currentTime
          : base + Math.max(0, now - start) / 1000;
      const t = Math.min(len, clock);
      sound.volume = Math.max(0, Math.min(1, (len - t) / 1.15));
      if (t >= len) {
        elapsed.current = 0;
        setPosition(Math.min(2.1, len / 2));
        setPlaying(false);
        setHasPlayed(false);
        return;
      }
      if (!film.portraitClips || Math.floor(t * 24) !== Math.floor(elapsed.current * 24)) {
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
  }, [len, playing, film.portraitClips, review, song, draft.music]);
  const stops: [TargetField, number, number?, number?][] =
    active.kind === "names"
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
      ? venue(film, draft, i)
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
                  editing === "venue" ? 58 : editing === "first" || editing === "second" ? 22 : 48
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
      <audio loop={!!song} ref={audio} muted={muted} preload="metadata" src={track} />
      <div className={s.controls}>
        <button
          disabled={!images.length}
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
function Export({ film, draft, song }: { film: Film; draft: Draft; song?: File }) {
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
  async function generate() {
    setBusy(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    try {
      const json = JSON.stringify({ slug: film.slug, draft });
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
      if (!response.ok) throw Error();
      const file = new File([await response.blob()], film.slug + ".mp4", {
        type: "video/mp4",
      });
      if (!abort.signal.aborted) setOutput({ file, url: URL.createObjectURL(file) });
    } catch {
      if (!abort.signal.aborted) setError("Could not prepare your video. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const issue = validate(film, draft);
  return (
    <div className={s.export}>
      {issue && <p role="alert">{issue}</p>}
      {output ? (
        <>
          <a className={s.action} download={output.file.name} href={output.url}>
            <Download size={17} />
            Download MP4
          </a>
          {navigator.canShare?.({ files: [output.file] }) && (
            <button
              className={s.secondary}
              onClick={async () => {
                try {
                  await navigator.share({ files: [output.file] });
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

export function Studio({ film }: { film: Film }) {
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let alive = true;
    loadArt(film)
      .then((imgs) => {
        if (alive) setImages(imgs);
      })
      .catch(() => {
        if (alive) setLoadError("Could not load the scenes. Refresh to retry.");
      });
    return () => {
      alive = false;
    };
  }, [film]);
  const [draft, setDraft] = useState<Draft>(film.sample);
  const [index, setIndex] = useState(1);
  const [revision, setRevision] = useState(0);
  const [song, setSong] = useState<{ url: string; file: File }>();
  useEffect(
    () => () => {
      if (song) URL.revokeObjectURL(song.url);
    },
    [song],
  );
  const [saved, setSaved] = useState(false);
  const key = "apnaite:films:v1:" + film.slug;
  const review = index === film.shots.length;
  const shot = film.shots[index];
  const skipped = draft.omitted.includes(index);
  const line = timeline(film, draft);
  const end = film.shots.length - 1;
  const order = [1, ...film.shots.map((_, i) => i).slice(2, end), 0, end, end + 1];
  const active = order.indexOf(index);
  useEffect(() => {
    const restore = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const previous = JSON.parse(raw);
          if (
            typeof previous?.first === "string" &&
            typeof previous?.second === "string" &&
            typeof previous?.welcome === "string" &&
            typeof previous?.closing === "string" &&
            Array.isArray(previous.omitted) &&
            film.shots.every(
              (shot, i) => shot.kind !== "event" || typeof previous.events?.[i]?.venue === "string",
            ) &&
            Object.hasOwn(scores, previous.music)
          ) {
            setDraft(previous);
            setSaved(true);
          }
        }
      } catch {
        /* Editing also works with local storage disabled. */
      }
    });
    return () => cancelAnimationFrame(restore);
  }, [key, film]);
  function update(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    setRevision((v) => v + 1);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }
  const info = draft.events[index];
  function editEvent(patch: Partial<EventInfo>) {
    update({ events: { ...draft.events, [index]: { ...info, ...patch } } });
  }
  const playerDraft = skipped
    ? { ...draft, omitted: draft.omitted.filter((i) => i !== index) }
    : draft;
  const textField = (
    label: string,
    field: "parents" | "welcome" | "closing" | "first" | "second",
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
  return (
    <div className={s.page}>
      <Header editing />
      <div className={s.studio}>
        <div className={s.sheet}>
          <div className={s.eyebrow}>
            {film.name}{" "}
            <span>
              {Math.round(duration(line) * 10) / 10} sec · {line.length} scenes
            </span>
          </div>
          <h1>{review ? "Review your film" : shot.kind === "names" ? "Your names" : shot.title}</h1>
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
                      update({ music: e.target.value as Music });
                    }}
                  >
                    {song && <option value="custom">{song.file.name}</option>}
                    {Object.entries(scores)
                      .filter(([v]) => v !== "judijodi" || film.clips)
                      .map(([val, name]) => (
                        <option key={val} value={val}>
                          {name}
                        </option>
                      ))}
                  </select>
                </label>
                <p>
                  Check the names, dates and places before exporting. Select any scene to edit it.
                </p>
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
                    }}
                  />
                </label>
                <Export
                  key={(song?.url ?? "") + revision}
                  film={film}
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
                  info && (
                    <>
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
                      {!info.same && (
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
            {saved && (
              <span>
                <Check size={14} />
                Saved on this device
              </span>
            )}
            <button
              onClick={() => {
                if (window.confirm("Replace your edits with the sample details?")) {
                  setSong(undefined);
                  update(film.sample);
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
          images={images}
          select={setIndex}
          loadError={loadError}
          update={update}
          song={song?.url}
          film={film}
          draft={playerDraft}
          index={review ? 0 : index}
          review={review}
        />
      </div>
    </div>
  );
}

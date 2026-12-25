"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  Flower2,
  MapPin,
  Menu,
  Music2,
  VolumeX,
  X,
} from "lucide-react";
import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";
import type { BloomInvitation } from "../bloom/content";
import { scheduleTime, weddingCalendar, weddingDateLabel } from "../bloom/calendar";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useParentMusic, type EditorMessage } from "../components/editor-preview";
import { useTemplateMusic } from "../components/music-context";
import { Reply } from "../jaipur/reply";
import { kashtiDesign, kashtiSample, chaptersFor, type Chapter } from "./content";
import type { voyage } from "./voyage";
import s from "./invitation.module.css";

export function KashtiInvitation({ saved }: { saved?: BloomInvitation }) {
  const { invitation, isSample, payload, pending, unsupported } = useInvitationDetails(
    kashtiSample,
    saved,
  );
  if (!invitation)
    return (
      <main className={s.loading} role="status">
        {pending
          ? "Opening the invitation…"
          : unsupported
            ? "Please use an up-to-date browser."
            : "Ask your hosts for the complete invitation link."}
      </main>
    );
  return <Lake key={payload} inv={invitation} sample={isSample} editing={payload === "preview"} />;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function ChapterText({
  stop,
  inv,
  lamp,
  more,
}: {
  stop: Chapter;
  inv: BloomInvitation;
  lamp: () => void;
  more: () => void;
}) {
  const { names, family, events, venue, weddingDate, address } = inv;
  const { event, section } = stop;
  const date = (iso: string) => new Date(iso + "T00:00:00Z");
  const days = [weddingDate, ...events.map((e) => e.date)].sort();
  const together = names.join(" & ");
  if (section === "cover")
    return (
      <>
        <div className={s.flourish}>
          <Flower2 size={30} />
        </div>
        <div className={s.kicker}>The wedding of</div>
        <h1
          style={{
            fontSize: "calc(" + Math.min(19.4, 268 / Math.max(1, together.length)) + " * var(--u))",
          }}
        >
          {names[0]} <span>&amp;</span> {names[1]}
        </h1>
        <p>{dateFormat.formatRange(date(days[0]), date(days[days.length - 1]))}</p>
        <div className={s.locale}>{venue}</div>
      </>
    );
  if (section === "family")
    return (
      <>
        <div className={s.kicker}>With love from</div>
        <h2>{family?.hosts || "Our families"}</h2>
        <p>Join us as {names.join(" and ")} begin their life together.</p>
        {family?.blessings.some(Boolean) || family?.fullNames?.some(Boolean) ? (
          <button className={s.action} onClick={more}>
            Meet the families
          </button>
        ) : (
          <button className={s.action} onClick={() => weddingCalendar(inv)}>
            <CalendarDays />
            Save the wedding date
          </button>
        )}
      </>
    );
  if (event)
    return (
      <>
        <div className={s.kicker}>{weddingDateLabel(event.date)}</div>
        <h2>{event.title}</h2>
        <div className={s.time}>
          {scheduleTime(event.date, event.time)} {event.location && " ✦ " + event.location}
        </div>
        {event.outfit && <p className={s.sub}>{event.outfit}</p>}
        {event.description || event.subSchedule ? (
          <button className={s.action} onClick={more}>
            Details &amp; calendar
          </button>
        ) : (
          <Calendar inv={inv} stop={stop} />
        )}
      </>
    );
  if (section === "venue")
    return (
      <>
        <div className={s.kicker}>The venue</div>
        <h2>{venue}</h2>
        <p>{address}</p>
        <a
          className={s.action}
          href={
            inv.mapUrl ||
            "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(venue + ", " + address)
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin />
          Open in Maps
        </a>
      </>
    );
  return (
    <>
      <div className={s.flourish}>
        <Flower2 size={30} />
      </div>
      <div className={s.kicker}>Kindly RSVP</div>
      <h2>Will you join us?</h2>
      <p>With love, {together}</p>
      <button className={s.action} onClick={lamp}>
        Float a diya for the couple
      </button>
      {inv.galleryUrl && (
        <a className={s.action} href={inv.galleryUrl} target="_blank" rel="noreferrer">
          Photo album
        </a>
      )}
    </>
  );
}

function Calendar({ inv, stop }: { inv: BloomInvitation; stop: Chapter }) {
  const e = stop.event;
  if (!e) return null;
  return (
    <button
      className={s.action}
      onClick={() =>
        weddingCalendar(
          { ...inv, weddingDate: e.date },
          {
            title: e.title + " · " + inv.names.join(" & "),
            time: e.time,
            durationMinutes: 120,
            location: e.location || undefined,
          },
        )
      }
    >
      <CalendarDays />
      Add to calendar
    </button>
  );
}

function Lake({
  inv,
  sample,
  editing,
}: {
  inv: BloomInvitation;
  sample: boolean;
  editing: boolean;
}) {
  const stops = chaptersFor(inv);
  const [page, setPage] = useState(0),
    [status, setStatus] = useState<boolean | null>(null);
  const last = stops.length - 1,
    n = Math.min(page, last),
    stop = stops[n];
  const canvas = useRef<HTMLCanvasElement>(null),
    grain = useRef<HTMLDivElement>(null),
    words = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof voyage> | null>(null);
  const audio = useRef<HTMLAudioElement>(null),
    muted = useRef(false),
    [playing, setPlaying] = useState(false);
  const menu = useRef<HTMLDialogElement>(null),
    reply = useRef<HTMLDialogElement>(null),
    detail = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  // Leave taps and swipes to the canvas unless the text itself needs to scroll.
  useEffect(() => {
    const chapter = words.current?.querySelector<HTMLElement>("[data-text]");
    if (!chapter) return;
    const measure = () => {
      const scrollable = chapter.scrollHeight > chapter.clientHeight + 1;
      chapter.style.pointerEvents = scrollable ? "auto" : "";
      if (scrollable) chapter.tabIndex = 0;
      else chapter.removeAttribute("tabindex");
    };
    const observer = new ResizeObserver(measure);
    observer.observe(chapter);
    for (const child of chapter.children) observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, [n, inv]);
  const external = useParentMusic();
  const { tracks, recommended } = useTemplateMusic("kashti");
  const track =
    editing || external ? null : tracks.find((t) => t.slug === (inv.music ?? recommended));
  const requested = useRef("cover");
  const active = useRef(stops);
  useEffect(() => {
    active.current = stops;
  });
  const layout = stops.map((s) => s.scene).join(",");
  useEffect(() => {
    let removed = false;
    void import("./voyage")
      .then(({ voyage }) => {
        if (removed) return;
        const v = voyage(canvas.current!, grain.current!, words.current!, setPage, setStatus);
        controller.current = v;
        const i = active.current.findIndex((s) => s.section === requested.current);
        if (i > 0) v.jump(i, active.current[i], true);
      })
      .catch(() => {
        if (!removed) setStatus(false);
      });
    const pause = () => {
      if (document.hidden) audio.current?.pause();
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      removed = true;
      controller.current?.dispose();
      controller.current = null;
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);
  useEffect(() => {
    if (!editing) return;
    function show() {
      const current = controller.current?.index ?? 0;
      const index =
        active.current[current]?.section === requested.current
          ? current
          : active.current.findIndex((s) => s.section === requested.current);
      if (index >= 0) controller.current?.jump(index, active.current[index], true);
    }
    function receive(e: MessageEvent<EditorMessage>) {
      if (
        e.origin !== location.origin ||
        e.source !== parent ||
        e.data?.source !== "apnaite-editor" ||
        !e.data.section
      )
        return;
      requested.current = e.data.section;
      detail.current?.close();
      menu.current?.close();
      reply.current?.close();
      show();
    }
    show();
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [editing, layout]);
  const music = useCallback(() => {
    const a = audio.current;
    if (!a || muted.current || !a.paused) return;
    a.volume = 0.48;
    void a.play().catch(() => setPlaying(false));
  }, []);
  const jump = useCallback(
    (index: number, interrupt = false) => {
      const v = controller.current,
        s = active.current[index];
      if (!v || !s || (!interrupt && v.busy)) return;
      music();
      v.jump(index, s, editing);
      if (editing) {
        requested.current = s.section;
        parent.postMessage(
          { source: "apnaite-preview", type: "section", section: s.section },
          location.origin,
        );
      }
    },
    [music, editing],
  );
  useEffect(() => {
    let lastTime = -1000,
      amount = 0,
      fired = false;
    const blocked = () => !!document.querySelector("dialog[open]");
    function wheel(e: WheelEvent) {
      if (blocked() || e.ctrlKey || e.metaKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      if (e.target instanceof Element && e.target.closest("[data-text]")) {
        const el = e.target.closest("[data-text]")!;
        if (e.deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)
          return;
      }
      e.preventDefault();
      if (e.timeStamp - lastTime > 155 || amount * e.deltaY < 0) {
        amount = 0;
        fired = false;
      }
      lastTime = e.timeStamp;
      amount += e.deltaY * (e.deltaMode ? 30 : 1);
      if (!fired && Math.abs(amount) > 11) {
        fired = true;
        jump((controller.current?.index ?? 0) + Math.sign(amount));
      }
    }
    function key(e: KeyboardEvent) {
      if (blocked() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.matches("[data-text]")) return;
      if (e.key === " " && e.target instanceof Element && e.target.closest("button,a")) return;
      const i = controller.current?.index ?? 0;
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) jump(i + 1);
      else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) jump(i - 1);
      else if (e.key === "Home") jump(0);
      else if (e.key === "End") jump(active.current.length - 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [jump]);
  function down(e: PointerEvent<HTMLElement>) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as Element).closest("button,a,dialog,[data-text]")
    )
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    touch.current = { x: e.clientX, y: e.clientY };
  }
  function up(e: PointerEvent<HTMLElement>) {
    const pt = touch.current;
    if (!pt || !e.isPrimary) return;
    touch.current = null;
    const dx = pt.x - e.clientX,
      dy = pt.y - e.clientY,
      dist = Math.max(Math.abs(dx), Math.abs(dy));
    if (dist > 26) jump(n + Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy));
    else if (dist < 9) {
      if (n > 0 && e.clientY > innerHeight * 0.715) controller.current?.lamp(e.clientX, e.clientY);
      else jump(n + 1);
    }
  }
  return (
    <main
      className={s.book}
      data-page={stop.scene}
      data-editor-section="cover family functions venue extras"
      data-night={stop.scene >= 3 || undefined}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={() => {
        touch.current = null;
      }}
    >
      <canvas className={s.lake} ref={canvas} aria-hidden="true" />
      <div className={s.grain} ref={grain} />
      <header>
        <button
          className={s.round}
          aria-label="Invitation menu"
          onClick={() => menu.current?.showModal()}
        >
          <Menu />
        </button>
        {sample && !editing && (
          <nav className={s.sample} aria-label="Sample invitation">
            <Link href={routes.catalogue("sample")}>All designs</Link>
            <Link href={kashtiDesign.editor}>Use this design ↗</Link>
          </nav>
        )}
        {track && (
          <>
            <audio
              ref={audio}
              src={track.url}
              loop
              preload="none"
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
            <button
              className={s.round}
              aria-label={playing ? "Mute music" : "Play music"}
              aria-pressed={playing}
              onClick={() => {
                muted.current = playing;
                if (playing) audio.current?.pause();
                else music();
              }}
            >
              {playing ? <Music2 /> : <VolumeX />}
            </button>
          </>
        )}
      </header>
      <div className={s.words} ref={words} aria-live="polite">
        <section className={s.chapter} data-text key={n}>
          <ChapterText
            inv={inv}
            stop={stop}
            lamp={() => controller.current?.lamp(innerWidth * 0.5, innerHeight * 0.84)}
            more={() => detail.current?.showModal()}
          />
        </section>
      </div>
      <nav className={s.nav} aria-label="Invitation navigation">
        {n > 0 && (
          <button className={s.round} aria-label="Back" onClick={() => jump(n - 1)}>
            <ArrowLeft />
          </button>
        )}
        <button
          className={s.pill}
          onClick={() => {
            if (n === last) {
              music();
              reply.current?.showModal();
            } else jump(n + 1);
          }}
        >
          {n === 0
            ? "Open invitation"
            : n === last
              ? "Send your reply"
              : n === 1 && stops[n + 1].event
                ? "The celebrations"
                : stops[n + 1].label}
          <ArrowRight />
        </button>
        {n === 0 ? (
          <div className={s.hint}>Or scroll to set sail</div>
        ) : (
          <div className={s.stops}>
            {stops.map((item, i) => (
              <button
                key={i}
                aria-label={item.label}
                aria-current={n === i}
                onClick={() => jump(i, true)}
              />
            ))}
          </div>
        )}
      </nav>
      <dialog ref={menu} className={s.dialog} aria-label="Invitation menu">
        <button className={s.close} aria-label="Close" onClick={() => menu.current?.close()}>
          <X />
        </button>
        <h2>Our celebration</h2>
        {stops.map((item, i) => (
          <button
            key={i}
            className={s.item}
            onClick={() => {
              menu.current?.close();
              jump(i, true);
            }}
          >
            {item.label}
            <ArrowRight />
          </button>
        ))}
        <button
          className={s.action}
          onClick={() => {
            menu.current?.close();
            controller.current?.replay(stops[0]);
            if (audio.current) audio.current.currentTime = 0;
            music();
          }}
        >
          Replay from the start
        </button>
      </dialog>
      <dialog ref={detail} className={s.dialog} aria-label={stop.label}>
        <button className={s.close} aria-label="Close" onClick={() => detail.current?.close()}>
          <X />
        </button>
        {stop.event ? (
          <>
            <h2>{stop.event.title}</h2>
            <p>{stop.event.description}</p>
            <p>{stop.event.subSchedule}</p>
            <Calendar inv={inv} stop={stop} />
          </>
        ) : (
          <>
            <h2>{inv.family?.hosts}</h2>
            {inv.names.map((name, i) => (
              <p key={i}>
                <strong>{inv.family?.fullNames?.[i] || name}</strong>
                <br />
                {inv.family?.blessings[i]}
              </p>
            ))}
            <button className={s.action} onClick={() => weddingCalendar(inv)}>
              Save the wedding date
            </button>
          </>
        )}
      </dialog>
      <dialog ref={reply} className={s.reply} aria-label="RSVP">
        <button className={s.close} aria-label="Close" onClick={() => reply.current?.close()}>
          <X />
        </button>
        <Reply
          slug="kashti"
          sampleCity="Udaipur"
          invitation={inv}
          sample={sample}
          editing={editing}
        />
      </dialog>
      {status !== true && (
        <div className={s.loading} role="status">
          {status === false ? "Unable to load the artwork. Please refresh." : "Kashti"}
        </div>
      )}
    </main>
  );
}

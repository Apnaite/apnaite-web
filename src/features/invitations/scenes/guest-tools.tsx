import { useEffect, useState, useSyncExternalStore } from "react";
import { CalendarPlus, Camera, Download, Minus, Plus, Send, Share2 } from "lucide-react";
import { scheduleTime, weddingCalendar } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import { useIsEditorPreview, useParentMusic } from "../components/editor-preview";
import s from "./journey.module.css";

export function Countdown({
  start,
  label = "Counting down to the wedding",
}: {
  start: string;
  label?: string;
}) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    const first = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  const diff = Date.parse(start) - (now ?? Date.parse(start));
  if (now && diff <= 0) return null;
  return (
    <div className={s.clock}>
      <small>{label}</small>
      <div>
        {["Days", "Hours", "Minutes", "Seconds"].map((label, i) => (
          <span key={label}>
            <b>
              {now
                ? String(
                    Math.floor(diff / [86400000, 3600000, 60000, 1000][i]) %
                      [Infinity, 24, 60, 60][i],
                  ).padStart(2, "0")
                : "–"}
            </b>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

type ReplyProps = { inv: BloomInvitation; sample: boolean; keepsake?: string };
type Draft = { name: string; wish: string; counts: number[] };

function previousReply(key: string, events: BloomInvitation["events"]): Draft | null {
  try {
    // Jaipur formerly saved a single guest total and the selected event titles.
    // Keep that record intact and save independent counts under a separate key.
    const raw = localStorage.getItem(key + ":counts") ?? localStorage.getItem(key);
    if (!raw) return null;
    const { name, wish, counts, celebrations, guests } = JSON.parse(raw);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 70 ||
      typeof wish !== "string" ||
      wish.length > 500
    )
      return null;
    if (
      Array.isArray(counts) &&
      counts.length === events.length &&
      counts.every((n) => Number.isInteger(n) && n >= 0 && n <= 99)
    )
      return { name, wish, counts };
    if (!Array.isArray(celebrations) || !Number.isInteger(guests) || guests < 0 || guests > 6)
      return null;
    const titles = events.map((e) =>
      events.some((other) => other !== e && other.title === e.title)
        ? [e.title, e.date, e.time].join(" · ")
        : e.title,
    );
    if (celebrations.every((title) => titles.includes(title)))
      return {
        name,
        wish,
        counts: titles.map((title) => (celebrations.includes(title) ? guests : 0)),
      };
  } catch {
    // An unavailable store or invalid record must not prevent the reply.
  }
  return null;
}

function ReplyActions({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    setStatus("");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Wedding RSVP", text });
        setStatus("Check your conversation to confirm delivery.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Reply copied. Paste it into a message to share it.");
    } catch {
      setStatus("Select and copy the reply above, or download it to share.");
    }
  }
  return (
    <>
      <button type="button" className={s.button} onClick={share}>
        <Share2 size={16} />
        Share reply
      </button>
      <a
        className={s.button}
        download="Wedding-RSVP.txt"
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
      >
        <Download size={16} />
        Download reply
      </a>
      {status && <p>{status}</p>}
    </>
  );
}

export function Reply(props: ReplyProps) {
  return props.keepsake ? <KeepsakeReply {...props} /> : <ReplyForm {...props} />;
}

// Read once after hydration. An edit in another tab shouldn't replace a draft in progress.
const subscribe = () => () => {};
function KeepsakeReply({ inv, sample, keepsake }: ReplyProps) {
  const editing = useIsEditorPreview();
  const reviewing = useParentMusic();
  const preview = sample || editing || reviewing;
  const ids = inv.events.map((e) => e.id);
  const persist =
    !preview &&
    ["aks", "waqt", "first-print", "neel"].includes(keepsake ?? "") &&
    ids.length > 0 &&
    ids.every(Boolean);
  const key = useSyncExternalStore(
    subscribe,
    () => (persist ? "apnaite:rsvp:" + ids.join(":") : ""),
    () => "",
  );
  return <ReplyForm key={key} inv={inv} sample={preview} keepsake={keepsake} storage={key} />;
}

function ReplyForm({ inv, sample, keepsake, storage }: ReplyProps & { storage?: string }) {
  const [previous] = useState(() => (storage ? previousReply(storage, inv.events) : null));
  const [counts, setCounts] = useState(() => previous?.counts ?? inv.events.map(() => 1));
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState("");
  function submit(form: HTMLFormElement) {
    const values = new FormData(form);
    const message = [
      inv.names.join(" & ") + " · RSVP from " + String(values.get("guest")).trim(),
      ...inv.events.map(
        (e, i) =>
          e.title +
          " · " +
          scheduleTime(e.date, e.time) +
          " · " +
          e.date +
          " — " +
          (counts[i] || "Unable to attend"),
      ),
      String(values.get("wish")).trim(),
    ].join("\n");
    if (storage) {
      try {
        localStorage.setItem(
          storage + ":counts",
          JSON.stringify({
            name: String(values.get("guest")).trim(),
            wish: String(values.get("wish")).trim(),
            counts,
          }),
        );
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }
    setResult(message);
    if (!sample && inv.hostPhone)
      window.open(
        "https://wa.me/" + inv.hostPhone + "?text=" + encodeURIComponent(message),
        "_blank",
        "noopener,noreferrer",
      );
  }
  return (
    <form
      className={s.reply}
      onChange={() => setResult("")}
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
    >
      <small>Kindly reply</small>
      <h2>Will you join us?</h2>
      <p>Choose a guest count for each gathering. Set it to zero if you can’t attend.</p>
      <label>
        Your name
        <input
          name="guest"
          defaultValue={previous?.name}
          required
          pattern=".*\S.*"
          autoComplete="name"
          maxLength={70}
        />
      </label>
      {inv.events.map((e, i) => (
        <div key={e.id ?? i} className={s.row}>
          <span>
            {e.title}
            <small>
              {e.date} · {scheduleTime(e.date, e.time)}
            </small>
          </span>
          {[-1, 1].map((n) => (
            <span key={n}>
              {n === 1 && <strong>{counts[i]}</strong>}
              <button
                type="button"
                aria-label={(n > 0 ? "Add guest for " : "Remove guest for ") + e.title}
                disabled={n < 0 ? !counts[i] : counts[i] >= 99}
                onClick={() => {
                  setResult("");
                  setCounts((old) => old.map((v, j) => (j === i ? v + n : v)));
                }}
              >
                {n < 0 ? <Minus size={16} /> : <Plus size={16} />}
              </button>
            </span>
          ))}
        </div>
      ))}
      <label>
        Wishes for the couple
        <textarea
          name="wish"
          defaultValue={previous?.wish}
          rows={3}
          maxLength={500}
          placeholder="Leave a little note…"
        />
      </label>
      {storage && <p>Preparing your reply saves a copy on this device.</p>}
      <button className={s.button}>
        <Send size={16} />
        {sample ? "Preview my reply" : inv.hostPhone ? "Continue to WhatsApp" : "Prepare my reply"}
      </button>
      {result && (
        <div role="status">
          <p>
            {sample
              ? "Sample only. Nothing was sent."
              : inv.hostPhone
                ? "Finish sending in WhatsApp, or copy the reply below and send it to your hosts."
                : "Copy and send this reply to your hosts."}
          </p>
          {storage && !saved && <p>This browser could not save a copy on this device.</p>}
          <p className={s.message}>{result}</p>
          {keepsake && <ReplyActions text={sample ? "Sample reply\n" + result : result} />}
        </div>
      )}
    </form>
  );
}

export function Photos() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");
  async function share() {
    if (!navigator.canShare?.({ files })) {
      setStatus("Open your photo app and share these pictures with the hosts directly.");
      return;
    }
    try {
      await navigator.share({ files });
      setStatus("Check the conversation to confirm delivery.");
    } catch {
      setStatus("Sharing cancelled or unavailable. You can also share from your photo app.");
    }
  }
  return (
    <div className={s.photos}>
      <Camera size={28} />
      <h3>Through your eyes</h3>
      <p>Share your favourite photographs with the family.</p>
      <label className={s.button}>
        {files.length ? files.length + " selected" : "Choose photos"}
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => {
            setStatus("");
            setFiles(Array.from(e.target.files ?? []));
          }}
        />
      </label>
      {files.length > 0 && (
        <button className={s.button} onClick={share}>
          Share photos
        </button>
      )}
      <p role="status">{status}</p>
    </div>
  );
}

export function EventCalendar({
  inv,
  index,
  room,
  separateVenue,
}: {
  inv: BloomInvitation;
  index: number;
  room?: string;
  separateVenue?: boolean;
}) {
  const { venue, address, names } = inv;
  const e = inv.events[index];
  return (
    <button
      className={s.button}
      onClick={() =>
        weddingCalendar(
          { ...inv, weddingDate: e.date },
          {
            time: e.time,
            durationMinutes: 120,
            title: e.title + " · " + names.join(" & "),
            location:
              separateVenue && room ? room : [room, venue, address].filter(Boolean).join(", "),
            filename: "celebration-" + (index + 1) + ".ics",
          },
        )
      }
    >
      <CalendarPlus size={16} />
      Add to calendar
    </button>
  );
}

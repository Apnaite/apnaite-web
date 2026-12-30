import { Feather, Send, type LucideIcon } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import type { BloomInvitation } from "../bloom/content";
import { useGuestMode } from "../components/editor-preview";
import s from "./journey.module.css";

export type Wish = { id: string; name: string; message: string };

const WISHES_EVENT = "apnaite-wishes";

function subscribeToWishes(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(WISHES_EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(WISHES_EVENT, change);
  };
}

function wishesKey(invite: BloomInvitation, design: string, sample: boolean) {
  const prefix = "apnaite:" + design + ":wishes:v1:";
  if (sample) return prefix + "sample";
  const ids = invite.events.map((event) => event.id);
  // Keep the original guestbooks readable, including links created before event IDs.
  if (design !== "rambagh" && design !== "rosewater" && ids.length && ids.every(Boolean))
    return prefix + ids.join(":");
  const identity = JSON.stringify([
    invite.names,
    invite.weddingDate,
    invite.venue,
    invite.address,
    invite.hostPhone,
  ]);
  let hash = 2166136261;
  for (const character of identity) hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619);
  return prefix + (hash >>> 0).toString(36);
}

function readWishes(key: string) {
  if (!key) return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function parseWishes(value: string): Wish[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item): item is Wish =>
            !!item &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.message === "string",
        )
        .slice(0, 24);
    }
  } catch {
    return [];
  }
  return [];
}

export function useGuestbook(invite: BloomInvitation, sample: boolean, design: string) {
  const { preview, framed } = useGuestMode(sample);
  const hostPhone = invite.hostPhone.replace(/\D/g, "");
  const canMessage = !preview && /^[1-9]\d{7,14}$/.test(hostPhone);
  const key = framed || canMessage ? "" : wishesKey(invite, design, sample);
  const saved = useSyncExternalStore(
    subscribeToWishes,
    () => readWishes(key),
    () => "",
  );
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  function submitWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const guest = name.trim();
    const note = message.trim();
    if (!guest || !note) return;
    if (framed) {
      setStatus("Preview only. Nothing was saved or sent.");
      return;
    }
    if (canMessage) {
      const text =
        "Dear " + invite.names.join(" and ") + ",\n\n" + note + "\n\nWith love, " + guest;
      window.open(
        "https://wa.me/" + hostPhone + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener,noreferrer",
      );
      setStatus("Finish sending your wish in WhatsApp.");
      return;
    }

    try {
      const wish = {
        id: window.crypto.randomUUID?.() ?? String(Date.now()),
        name: guest,
        message: note,
      };
      const next = [wish, ...parseWishes(readWishes(key))].slice(0, 24);
      window.localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(WISHES_EVENT));
      setName("");
      setMessage("");
      setStatus("Wish saved on this device.");
    } catch {
      setStatus("This browser couldn’t save the wish. Your message is still in the form.");
    }
  }

  return {
    name,
    message,
    status,
    submitWish,
    setName(value: string) {
      setName(value);
      setStatus("");
    },
    setMessage(value: string) {
      setMessage(value);
      setStatus("");
    },
    savedWishes: parseWishes(saved),
    action: framed ? "Preview wish" : canMessage ? "Continue to WhatsApp" : "Save wish",
    helper: framed
      ? "Preview only. Nothing will be saved or sent."
      : canMessage
        ? "WhatsApp opens with your note ready to send."
        : "Your wish stays on this device. It won’t be sent to the couple.",
  };
}

export function Wishes({
  inv,
  sample,
  design,
  mark: Mark = Feather,
}: {
  inv: BloomInvitation;
  sample: boolean;
  design: string;
  mark?: LucideIcon;
}) {
  const { name, setName, message, setMessage, status, submitWish, savedWishes, action, helper } =
    useGuestbook(inv, sample, design);
  return (
    <section className={s.reply + " " + s.guestbook} aria-labelledby="guestbook-heading">
      <div className={s.flourish} aria-hidden="true">
        <Mark size={27} strokeWidth={1.4} />
      </div>
      <small>The guestbook</small>
      <h2 id="guestbook-heading">Leave a wish</h2>
      <p>For {inv.names.join(" & ")}</p>
      <form onSubmit={submitWish}>
        <label>
          Your name
          <input
            autoComplete="name"
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <label>
          Your wish
          <textarea
            rows={3}
            maxLength={300}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            required
          />
        </label>
        <button className={s.button} type="submit" disabled={!name.trim() || !message.trim()}>
          <Send size={15} aria-hidden /> {action}
        </button>
        <p>{helper}</p>
        <p role="status">{status}</p>
      </form>
      {savedWishes.length > 0 && (
        <div aria-label="Wishes saved on this device">
          {savedWishes.map((wish) => (
            <figure key={wish.id}>
              <blockquote>“{wish.message}”</blockquote>
              <figcaption>{wish.name}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

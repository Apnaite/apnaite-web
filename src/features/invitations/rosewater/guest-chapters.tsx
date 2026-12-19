"use client";

import { ArrowUpRight, CalendarDays, Camera, MapPin, MessageCircle, Send, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { DragEvent, FormEvent } from "react";

import { weddingCalendar, weddingDateLabel } from "../bloom/calendar";
import type { BloomInvitation } from "../bloom/content";
import styles from "./guest-chapters.module.css";

type ChapterProps = { invite: BloomInvitation; baseArt: string };
type GuestChapterProps = ChapterProps & { isSample: boolean };
type Wish = { id: string; name: string; message: string };

const SAMPLE_WISHES = [
  {
    id: "sample-1",
    name: "Aditi and Rohan",
    message:
      "Here’s to Sunday breakfasts, kitchen dancing and a lifetime of laughing at the same old stories.",
  },
  {
    id: "sample-2",
    name: "Nani",
    message: "May your home always have an extra chair at the table. All my love to you both.",
  },
];

const WISHES_EVENT = "apnaite-rosewater-wishes";
const MAX_PHOTOS = 8;
const MAX_PHOTO_SIZE = 20 * 1024 * 1024;
const PHOTO_EXTENSIONS = /\.(?:avif|gif|heic|heif|jpe?g|png|webp)$/i;

function subscribeToWishes(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(WISHES_EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(WISHES_EVENT, change);
  };
}

function wishesKey(invite: BloomInvitation, isSample: boolean) {
  if (isSample) return "apnaite:rosewater:wishes:v1:sample";
  const identity = JSON.stringify([
    invite.names,
    invite.weddingDate,
    invite.venue,
    invite.address,
    invite.hostPhone,
  ]);
  let hash = 2166136261;
  for (const character of identity) hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619);
  return `apnaite:rosewater:wishes:v1:${(hash >>> 0).toString(36)}`;
}

function readWishes(key: string) {
  try {
    return window.localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function parseWishes(value: string): Wish[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is Wish =>
          !!item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.message === "string",
      );
    }
  } catch {
    return [];
  }
  return [];
}

function WishNote({ wish }: { wish: Wish }) {
  return (
    <figure className={styles.note}>
      <blockquote>“{wish.message}”</blockquote>
      <figcaption>{wish.name}</figcaption>
    </figure>
  );
}

export function RosewaterWishes({ invite, isSample }: GuestChapterProps) {
  const key = wishesKey(invite, isSample);
  const saved = useSyncExternalStore(
    subscribeToWishes,
    () => readWishes(key),
    () => "",
  );
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const hostPhone = invite.hostPhone.replace(/\D/g, "");
  const canMessage = !isSample && /^[1-9]\d{7,14}$/.test(hostPhone);
  const savedWishes = parseWishes(saved);

  function submitWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const guest = name.trim();
    const note = message.trim();
    if (!guest || !note) return;

    if (canMessage) {
      const text = `Dear ${invite.names.join(" and ")},\n\n${note}\n\nWith love, ${guest}`;
      window.open(
        `https://wa.me/${hostPhone}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer",
      );
      setStatus("Finish sending your wish in WhatsApp.");
      return;
    }

    try {
      const wish = { id: window.crypto.randomUUID(), name: guest, message: note };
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

  return (
    <section
      className={`${styles.chapter} ${styles.wishes}`}
      id="rosewater-wishes"
      data-editor-section="extras"
      aria-labelledby="rosewater-wishes-heading"
    >
      <div className={styles.wishLayout}>
        <header className={styles.chapterHeader}>
          <MessageCircle className={styles.motif} size={25} strokeWidth={1.35} aria-hidden />
          <p className={styles.eyebrow}>The guestbook</p>
          <h2 id="rosewater-wishes-heading">A few words of love</h2>
          <p>A memory, a blessing or a little advice for {invite.names.join(" and ")}.</p>
        </header>
        <form className={styles.form} onSubmit={submitWish}>
          <label>
            Your name
            <input
              autoComplete="name"
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              value={name}
              required
            />
          </label>
          <label>
            Your wish
            <textarea
              maxLength={300}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              value={message}
              required
            />
          </label>
          <button
            type="submit"
            className={styles.primary}
            disabled={!name.trim() || !message.trim()}
          >
            {canMessage ? "Continue to WhatsApp" : "Save wish"}
            <Send size={15} aria-hidden />
          </button>
          <p className={styles.helper}>
            {canMessage
              ? "WhatsApp opens with your note ready to send."
              : "Saved wishes stay on this device and are never sent to the couple here."}
          </p>
          <p className={styles.status} role="status">
            {status}
          </p>
        </form>
      </div>
      {isSample && (
        <div className={styles.notesArea}>
          <h3>Sample guestbook entries</h3>
          <div className={styles.notes}>
            {SAMPLE_WISHES.map((wish) => (
              <WishNote key={wish.id} wish={wish} />
            ))}
          </div>
        </div>
      )}
      {savedWishes.length > 0 && (
        <div className={styles.notesArea}>
          <h3>Wishes saved on this device</h3>
          <div className={styles.notes}>
            {savedWishes.map((wish) => (
              <WishNote key={wish.id} wish={wish} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function photoKey(file: File) {
  return JSON.stringify([file.name, file.size, file.lastModified]);
}

function supportsPhotoShare(files: File[]) {
  if (!files.length || typeof navigator === "undefined" || !navigator.share || !navigator.canShare)
    return false;
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

function PhotoPreview({ file, remove }: { file: File; remove: () => void }) {
  const image = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <li className={styles.preview}>
      {failed ? (
        <span className={styles.placeholder}>Preview unavailable</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- This image is a local object URL.
        <img ref={image} alt="" onError={() => setFailed(true)} />
      )}
      <span className={styles.fileName} title={file.name}>
        {file.name}
      </span>
      <button
        type="button"
        className={styles.remove}
        onClick={remove}
        aria-label={`Remove ${file.name}`}
      >
        <X size={15} aria-hidden />
      </button>
    </li>
  );
}

export function RosewaterPhotos({ invite, baseArt, isSample }: GuestChapterProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const canShare = supportsPhotoShare(files);

  function addPhotos(incoming: FileList | File[]) {
    const next = [...files];
    let skipped = 0;
    for (const file of Array.from(incoming)) {
      const valid =
        PHOTO_EXTENSIONS.test(file.name) && (!file.type || file.type.startsWith("image/"));
      if (
        !valid ||
        file.size <= 0 ||
        file.size > MAX_PHOTO_SIZE ||
        next.length >= MAX_PHOTOS ||
        next.some((item) => photoKey(item) === photoKey(file))
      ) {
        skipped += 1;
      } else {
        next.push(file);
      }
    }
    setFiles(next);
    setStatus(
      skipped ? "Some files were skipped. Choose up to eight supported photos of 20 MB each." : "",
    );
  }

  function dropPhotos(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    addPhotos(event.dataTransfer.files);
  }

  async function sharePhotos() {
    if (!canShare || busy) return;
    setBusy(true);
    try {
      await navigator.share({ files });
      setStatus("Your device opened a share destination. Apnaite didn’t upload these photos.");
    } catch (error) {
      setStatus(
        error instanceof DOMException && error.name === "AbortError"
          ? "Sharing was cancelled."
          : "Couldn’t open sharing. Your selected photos are still here.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className={`${styles.chapter} ${styles.photos}`}
      id="rosewater-photos"
      aria-labelledby="rosewater-photos-heading"
    >
      <div className={styles.photoContent}>
        <header className={styles.chapterHeader}>
          <Camera className={styles.motif} size={26} strokeWidth={1.35} aria-hidden />
          <p className={styles.eyebrow}>Through your eyes</p>
          <h2 id="rosewater-photos-heading">Share your photos</h2>
          <p>Keep a little of the day and pass it on to the people who were there.</p>
        </header>
        <div
          className={styles.drop}
          onDragOver={(event) => event.preventDefault()}
          onDrop={dropPhotos}
        >
          <input
            className={styles.fileInput}
            type="file"
            aria-label="Choose photos"
            accept=".avif,.gif,.heic,.heif,.jpeg,.jpg,.png,.webp"
            multiple
            ref={input}
            onChange={(event) => {
              if (event.target.files) addPhotos(event.target.files);
              event.target.value = "";
            }}
            tabIndex={-1}
          />
          <button className={styles.secondary} type="button" onClick={() => input.current?.click()}>
            <Camera size={17} aria-hidden /> Choose photos
          </button>
          <p className={styles.helper}>Or drop them here. Up to eight photos, 20 MB each.</p>
        </div>
        {files.length > 0 && (
          <ul className={styles.previews} aria-label="Selected photos">
            {files.map((file) => (
              <PhotoPreview
                key={photoKey(file)}
                file={file}
                remove={() => {
                  setFiles((current) =>
                    current.filter((item) => photoKey(item) !== photoKey(file)),
                  );
                  setStatus("");
                }}
              />
            ))}
          </ul>
        )}
        <div className={styles.actions}>
          {canShare && (
            <button className={styles.primary} type="button" onClick={sharePhotos} disabled={busy}>
              {busy ? "Opening share menu…" : "Share selected photos"}{" "}
              <Send size={15} aria-hidden />
            </button>
          )}
          {!isSample && invite.galleryUrl && (
            <a
              className={styles.secondary}
              href={invite.galleryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the hosts’ album <ArrowUpRight size={15} aria-hidden />
            </a>
          )}
        </div>
        {files.length > 0 && !canShare && (
          <p className={styles.helper}>
            This browser can preview your photos. To share, use your device’s photo app
            {!isSample && invite.galleryUrl ? " or the hosts’ album" : ""}.
          </p>
        )}
        <p className={styles.helper}>
          {isSample
            ? "Sample preview. Your photos stay on this device until you choose to share them."
            : "Photos stay on this device until you choose to share them."}
        </p>
        <p className={styles.status} role="status">
          {status}
        </p>
      </div>
      <div className={styles.photoArt}>
        <Image src={`${baseArt}/bouquet.webp`} alt="" fill sizes="(max-width: 720px) 90vw, 440px" />
      </div>
    </section>
  );
}

export function RosewaterVenue({ invite, baseArt }: ChapterProps) {
  const directions =
    invite.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${invite.venue}, ${invite.address}`)}`;
  return (
    <section
      className={`${styles.chapter} ${styles.venue}`}
      id="rosewater-venue"
      data-editor-section="venue"
      aria-labelledby="rosewater-venue-heading"
    >
      <div className={styles.venueContent}>
        <header className={styles.chapterHeader}>
          <MapPin className={styles.motif} size={26} strokeWidth={1.35} aria-hidden />
          <p className={styles.eyebrow}>The venue</p>
          <h2 id="rosewater-venue-heading">{invite.venue}</h2>
          <p>{invite.address}</p>
          <p>
            <time dateTime={invite.weddingDate}>{weddingDateLabel(invite.weddingDate)}</time>
          </p>
        </header>
        <div className={styles.actions}>
          <a className={styles.primary} href={directions} target="_blank" rel="noopener noreferrer">
            Get directions <ArrowUpRight size={16} aria-hidden />
          </a>
          <button
            className={styles.secondary}
            type="button"
            onClick={() => weddingCalendar(invite)}
          >
            <CalendarDays size={16} aria-hidden /> Save the date
          </button>
        </div>
      </div>
      <div className={styles.venueArt}>
        <Image src={`${baseArt}/bouquet.webp`} alt="" fill sizes="(max-width: 720px) 85vw, 400px" />
      </div>
    </section>
  );
}

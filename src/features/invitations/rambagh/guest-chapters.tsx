"use client";

import { ArrowUpRight, Camera, MapPin, Send, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";

import type { BloomInvitation } from "../bloom/content";
import { useGuestbook, type Wish } from "../scenes/wishes";
import styles from "./guest-chapters.module.css";

type ChapterProps = { invite: BloomInvitation; baseArt: string };
type GuestChapterProps = ChapterProps & { isSample: boolean };

const SAMPLE_WISHES = [
  {
    id: "sample-1",
    name: "Ananya",
    message: "Wishing you both a lifetime of laughter, adventure and love. See you at the mandap!",
  },
  {
    id: "sample-2",
    name: "Rahul & Kavya",
    message: "So happy for you two. Save us a spot on the dance floor at the Sangeet!",
  },
];

const MAX_PHOTOS = 8;
const MAX_PHOTO_SIZE = 20 * 1024 * 1024;
const PHOTO_EXTENSIONS = /\.(?:avif|gif|heic|heif|jpe?g|png|webp)$/i;

function WishNote({ wish }: { wish: Wish }) {
  return (
    <figure className={styles.note}>
      <blockquote>“{wish.message}”</blockquote>
      <figcaption>{wish.name}</figcaption>
    </figure>
  );
}

export function RambaghWishes({ invite, baseArt, isSample }: GuestChapterProps) {
  const { name, setName, message, setMessage, status, submitWish, savedWishes, action, helper } =
    useGuestbook(invite, isSample, "rambagh");

  return (
    <section
      className={`${styles.paper} ${styles.wishes}`}
      id="rambagh-wishes"
      data-editor-section="extras"
      aria-labelledby="rambagh-wishes-heading"
    >
      <CornerArt baseArt={baseArt} file="scroll-art.webp" position="topLeft" />
      <div className={styles.body}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>For {invite.names.join(" & ")}</p>
          <h2 id="rambagh-wishes-heading">Send your wishes</h2>
        </header>
        <form className={styles.form} onSubmit={submitWish}>
          <label>
            <span className={styles.visuallyHidden}>Your name</span>
            <input
              autoComplete="name"
              maxLength={60}
              placeholder="Your name"
              onChange={(event) => setName(event.target.value)}
              value={name}
              required
            />
          </label>
          <label>
            <span className={styles.visuallyHidden}>Your wish</span>
            <textarea
              maxLength={300}
              placeholder="Write a message for the couple"
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              value={message}
              required
            />
          </label>
          <button
            type="submit"
            className={styles.primary}
            disabled={!name.trim() || !message.trim()}
          >
            <Send size={14} aria-hidden /> {action}
          </button>
          <p className={styles.helper}>{helper}</p>
          <p className={styles.status} role="status">
            {status}
          </p>
        </form>
        {isSample && (
          <div className={styles.notes} aria-label="Sample wishes">
            {SAMPLE_WISHES.map((wish) => (
              <WishNote key={wish.id} wish={wish} />
            ))}
          </div>
        )}
        {savedWishes.length > 0 && (
          <div className={styles.notes} aria-label="Wishes saved on this device">
            {savedWishes.map((wish) => (
              <WishNote key={wish.id} wish={wish} />
            ))}
          </div>
        )}
      </div>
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

export function RambaghPhotos({ invite, baseArt, isSample }: GuestChapterProps) {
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
      className={`${styles.paper} ${styles.photos}`}
      id="rambagh-photos"
      aria-labelledby="rambagh-photos-heading"
    >
      <CornerArt baseArt={baseArt} file="scroll-art.webp" position="topRight" />
      <div className={styles.lotus}>
        <Image src={`${baseArt}/lotus.webp`} alt="" fill sizes="(max-width: 600px) 95vw, 490px" />
      </div>
      <div className={styles.body}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>For {invite.names.join(" & ")}</p>
          <h2 id="rambagh-photos-heading">Share your photos</h2>
          <p className={styles.intro}>
            Clicked a lovely moment of the couple?
            <br />
            Add it to their wedding album.
          </p>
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
          <button className={styles.choose} type="button" onClick={() => input.current?.click()}>
            <Camera size={18} aria-hidden />
            <span>Tap to add photos of the couple</span>
            <em>or drop them here</em>
          </button>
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
        {files.length > 0 && (
          <p className={styles.helper}>
            {files.length} {files.length === 1 ? "photo" : "photos"} selected on this device.
          </p>
        )}
        <p className={styles.status} role="status">
          {status}
        </p>
      </div>
    </section>
  );
}

type ArtPosition = "topLeft" | "topRight" | "bottomLeft" | "venueCanopy" | "venueFloral";

function CornerArt({
  baseArt,
  file,
  position,
}: {
  baseArt: string;
  file: string;
  position: ArtPosition;
}) {
  return (
    <div className={`${styles.ornament} ${styles[position]}`}>
      <Image src={`${baseArt}/${file}`} alt="" fill sizes="(max-width: 600px) 65vw, 350px" />
    </div>
  );
}

export function RambaghVenue({ invite, baseArt, isSample }: GuestChapterProps) {
  const directions =
    invite.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${invite.venue}, ${invite.address}`)}`;
  const phone = invite.hostPhone.replace(/\D/g, "");
  const canMessage = !isSample && /^[1-9]\d{7,14}$/.test(phone);
  return (
    <>
      <section
        className={`${styles.paper} ${styles.rsvp}`}
        id="rambagh-rsvp"
        data-editor-section="extras"
        aria-labelledby="rambagh-rsvp-heading"
      >
        <CornerArt baseArt={baseArt} file="scroll-art.webp" position="bottomLeft" />
        <div className={styles.body}>
          <p className={styles.intro}>
            Your gracious presence will make
            <br />
            our celebration truly special.
          </p>
          <p className={styles.intro}>
            We look forward to celebrating
            <br />
            this joyous occasion with you.
          </p>
          <h2 id="rambagh-rsvp-heading" className={styles.rsvpHeading}>
            RSVP
          </h2>
          {isSample && (
            <address className={styles.contacts}>
              <span>Shri Rohit Kapoor: +91 98XXX XXX01</span>
              <span>Shri Karan Kapoor: +91 98XXX XXX02</span>
              <span>Smt. Meera Kapoor: +91 98XXX XXX03</span>
            </address>
          )}
          {canMessage && (
            <a
              href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hello ${invite.names.join(" and ")}, I’m writing about your wedding invitation.`)}`}
              className={styles.secondary}
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact the hosts <ArrowUpRight size={14} aria-hidden />
            </a>
          )}
          {!isSample && !canMessage && (
            <p className={styles.helper}>Reply to the message that included your invitation.</p>
          )}
        </div>
      </section>
      <section
        className={`${styles.paper} ${styles.venue}`}
        id="rambagh-venue"
        data-editor-section="venue"
        aria-labelledby="rambagh-venue-heading"
      >
        <CornerArt baseArt={baseArt} file="canopy-art.webp" position="venueCanopy" />
        <CornerArt baseArt={baseArt} file="venue-art.webp" position="venueFloral" />
        <div className={styles.body}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>The venue</p>
            <h2 id="rambagh-venue-heading">{invite.venue}</h2>
            <address className={styles.address}>{invite.address}</address>
            {isSample && (
              <p className={styles.intro}>
                All celebrations are held
                <br />
                at the palace grounds
              </p>
            )}
          </header>
          <a className={styles.primary} href={directions} target="_blank" rel="noopener noreferrer">
            <MapPin size={15} aria-hidden /> Open in Google Maps
          </a>
        </div>
      </section>
    </>
  );
}

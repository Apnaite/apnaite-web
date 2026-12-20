"use client";

import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Eye,
  Heart,
  Play,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import { InvitationMusic } from "../components/invitation-music";
import { CardCover } from "../two-page/cover";
import { lanes, type Format, type Item } from "./content";
import { Featured } from "./featured";
import styles from "./collection.module.css";

const storageKey = "apnaite:shortlist:v1";
const filters = {
  all: "All designs",
  video: "Videos",
  animated: "Animated",
  paper: "Two-page",
} as const;

function HeartButton({
  item,
  saved,
  toggle,
}: {
  item: Item;
  saved: boolean;
  toggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      className={styles.heart}
      aria-pressed={saved}
      aria-label={"Shortlist " + item.design.title}
      onClick={() => toggle(item.design.id)}
    >
      <Heart size={20} aria-hidden fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

function UseDesign({ item }: { item: Item }) {
  return (
    <Link prefetch={false} className={styles.use} href={item.design.editor}>
      {item.kind === "video" ? "Use this video" : "Use this design"}{" "}
      <ArrowUpRight size={17} aria-hidden />
    </Link>
  );
}

function Preview({ item, heart, onClose }: { item: Item; heart: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={styles.dialog}
      ref={ref}
      aria-labelledby="preview-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        {item.kind === "animated" && <InvitationMusic design={item.design.id} inDialog />}
        <button type="button" aria-label="Close preview" className={styles.close} onClick={onClose}>
          <X size={20} />
        </button>
        <div className={styles.large}>
          {item.kind !== "paper" ? (
            <video
              src={item.design.video}
              poster={item.design.poster}
              autoPlay
              playsInline
              loop
              muted={item.kind === "animated"}
              controls={item.kind === "video"}
              aria-label={item.design.title + " preview"}
            />
          ) : (
            <CardCover design={item.design} details={item.design.sample} titleAs="span" />
          )}
        </div>
        <div className={styles.details}>
          <p className={styles.eyebrow}>
            {item.kind === "video"
              ? "Video invitation"
              : item.kind === "animated"
                ? "Animated invitation"
                : "Two-page card"}
          </p>
          <h2 id="preview-title">{item.design.title}</h2>
          <div className={styles.actions}>
            <UseDesign item={item} />
            {heart}
          </div>
          {item.kind === "video" ? (
            <p>{item.design.description}</p>
          ) : (
            <Link className={styles.guest} href={item.design.guest}>
              Open invitation <ArrowUpRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}

function Tile({
  item,
  heart,
  open,
  previewing,
}: {
  item: Item;
  heart: ReactNode;
  open: () => void;
  previewing: boolean;
}) {
  const [hover, setHover] = useState(false);
  const live = hover && !previewing;
  return (
    <article className={styles.tile} data-kind={item.kind}>
      <button
        type="button"
        className={styles.open}
        onClick={open}
        aria-label={"Preview " + item.design.title}
        onPointerEnter={(e) => {
          if (
            e.pointerType === "mouse" &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
      >
        <span className={styles.mat}>
          {item.kind !== "paper" ? (
            <span className={styles.poster}>
              <Image
                src={item.design.poster}
                fill
                alt=""
                sizes={
                  item.kind === "video"
                    ? "(max-width:740px) 44vw, 23vw"
                    : "(max-width:740px) 38vw, 240px"
                }
              />
              {live && item.kind === "animated" && (
                <video src={item.design.video} autoPlay muted playsInline loop aria-hidden />
              )}
            </span>
          ) : (
            <CardCover design={item.design} details={item.design.sample} titleAs="span" thumbnail />
          )}
          {item.kind === "video" && <span className={styles.duration}>{item.design.duration}</span>}
          <span className={styles.play}>
            {item.kind !== "paper" ? (
              <Play size={17} fill="currentColor" aria-hidden />
            ) : (
              <Eye size={19} aria-hidden />
            )}
          </span>
        </span>
        <span className={styles.caption}>
          {item.design.title}
          <ArrowUpRight size={17} aria-hidden />
        </span>
      </button>
      {heart}
    </article>
  );
}

function Shelf({ title, children }: { title: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(true);
  const [end, setEnd] = useState(true);
  useEffect(() => {
    const el = track.current!;
    const update = () => {
      setStart(el.scrollLeft < 2);
      setEnd(el.scrollWidth - el.clientWidth - el.scrollLeft < 2);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update);
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [children]);

  function move(direction: number) {
    const el = track.current!;
    const [first, second] = el.children;
    if (!second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const count = Math.max(1, Math.floor(el.clientWidth / step));
    el.scrollBy({ left: step * count * direction });
  }

  return (
    <section className={styles.shelf} aria-label={title}>
      <div className={styles.shelfTitle}>
        <h2>{title}</h2>
        {!(start && end) && (
          <>
            <button
              type="button"
              disabled={start}
              aria-label={"Previous designs in " + title}
              onClick={() => move(-1)}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              disabled={end}
              aria-label={"More designs in " + title}
              onClick={() => move(1)}
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
      <div ref={track} className={styles.track}>
        {children}
      </div>
    </section>
  );
}

export function InvitationCollection({ initialFormat }: { initialFormat: Format }) {
  const [format, setFormat] = useState<Format>(initialFormat);
  const [query, setQuery] = useState("");
  const [shortlist, setShortlist] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [preview, setPreview] = useState<Item | null>(null);

  useEffect(() => {
    function read() {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(ids)) setSaved(ids.filter((id) => typeof id === "string"));
      } catch {
        /* Keep the shortlist in memory if browser storage is unavailable. */
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Session only. */
    }
  }

  const heart = (item: Item) => (
    <HeartButton item={item} saved={saved.includes(item.design.id)} toggle={toggle} />
  );
  const q = query.toLowerCase().trim();
  const shown = lanes
    .map((lane) => ({
      ...lane,
      items: lane.items.filter((item) => {
        if (shortlist && !saved.includes(item.design.id)) return false;
        if (format !== "all" && item.kind !== format) return false;
        const style = item.kind === "paper" ? item.design.occasion : item.design.style;
        return [lane.title, style, item.design.title, item.design.description]
          .join(" ")
          .toLowerCase()
          .includes(q);
      }),
    }))
    .filter((lane) => lane.items.length);
  const showHero = !shortlist && !q;
  const featuredFormat = format === "all" ? "animated" : format;

  function reset(onlySaved = false) {
    setShortlist(onlySaved);
    setFormat("all");
    setQuery("");
    window.scrollTo(0, 0);
  }

  return (
    <div className={styles.collection} data-filtered={!showHero}>
      <header className={styles.header}>
        <Logo size="md" className={styles.logo} />
        <Link href="/invitations/videos" className={styles.videos}>
          <Clapperboard size={17} aria-hidden />
          Videos
        </Link>
        <button
          className={styles.saved}
          type="button"
          aria-pressed={shortlist}
          onClick={() => reset(!shortlist)}
        >
          <Heart size={20} aria-hidden fill={shortlist ? "currentColor" : "none"} />
          {shortlist ? "Show all" : "Shortlist"}
        </button>
      </header>
      <h1 className="sr-only">Invitation collection</h1>
      {showHero && (
        <Featured
          key={featuredFormat}
          format={featuredFormat}
          previewing={!!preview}
          actions={(item) => {
            return (
              <div className={styles.actions}>
                <button type="button" className={styles.preview} onClick={() => setPreview(item)}>
                  {item.kind === "paper" ? (
                    <Eye size={17} aria-hidden />
                  ) : (
                    <Play size={16} fill="currentColor" aria-hidden />
                  )}{" "}
                  Preview
                </button>
                <UseDesign item={item} />
                {heart(item)}
              </div>
            );
          }}
        />
      )}
      <div className={styles.gallery}>
        <div className={styles.filters}>
          <div role="group" aria-label="Invitation format" className={styles.formats}>
            {(Object.keys(filters) as Format[]).map((f) => (
              <button
                key={f}
                aria-pressed={format === f}
                type="button"
                onClick={() => setFormat(f)}
              >
                {filters[f]}
                {f === "video" && (
                  <span className={styles.newBadge} aria-hidden>
                    New
                  </span>
                )}
              </button>
            ))}
          </div>
          <label className={styles.search}>
            <Search size={17} aria-hidden />
            <input
              type="search"
              aria-label="Search designs"
              placeholder="Search designs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        {shown.map((lane) => (
          <Shelf key={lane.id} title={lane.title}>
            {lane.items.map((item) => (
              <Tile
                key={item.design.id}
                item={item}
                heart={heart(item)}
                previewing={!!preview}
                open={() => setPreview(item)}
              />
            ))}
          </Shelf>
        ))}
        {!shown.length && (
          <div className={styles.empty}>
            <p role="status">
              {shortlist && !saved.length
                ? "Tap a heart to save a design."
                : "No matching invitations."}
            </p>
            <button type="button" onClick={() => reset()}>
              Show all designs
            </button>
          </div>
        )}
      </div>
      {preview && (
        <Preview item={preview} heart={heart(preview)} onClose={() => setPreview(null)} />
      )}
    </div>
  );
}

"use client";

import { track, templateAction, type TemplateAction } from "@/lib/analytics";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Eye,
  Bookmark,
  Heart,
  Play,
  Search,
} from "lucide-react";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import type { CatalogueTemplate } from "@/features/templates/catalogue";
import { TemplateReel } from "./template-reel";
import { CardCover } from "../two-page/cover";
import { buildLanes, type Format, type Item } from "./content";
import { Featured, featuredItems } from "./featured";
import { LikeCount, likeDescription } from "./like-count";
import { useTemplateLikes } from "./use-template-likes";
import { useShortlist } from "./use-shortlist";
import styles from "./collection.module.css";

const filters = {
  all: "All designs",
  video: "Videos",
  animated: "Animated",
  paper: "Two-page",
} as const;

function BookmarkButton({
  item,
  saved,
  disabled,
  toggle,
}: {
  item: Item;
  saved: boolean;
  disabled: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.bookmark}
      disabled={disabled}
      aria-pressed={saved}
      aria-label={"Shortlist " + item.title}
      onClick={toggle}
    >
      <Bookmark size={20} aria-hidden fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

function UseDesign({ item }: { item: Item }) {
  return (
    <Link
      prefetch={false}
      className={styles.use}
      href={item.design.editor}
      onClick={() => track("Clicked Use", templateAction(item, "catalogue_featured"))}
    >
      {item.kind === "video" ? "Use this video" : "Use this design"}{" "}
      <ArrowUpRight size={17} aria-hidden />
    </Link>
  );
}

function Tile({
  item,
  controls,
  open,
  previewing,
}: {
  item: Item;
  controls: ReactNode;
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
        aria-label={"Preview " + item.title}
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
          {item.title}
          <ArrowUpRight size={17} aria-hidden />
        </span>
      </button>
      {controls}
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

export function InvitationCollection({
  initialFormat,
  initialPreview,
  templates,
}: {
  initialFormat: Format;
  initialPreview?: string;
  templates: CatalogueTemplate[];
}) {
  const lanes = useMemo(() => buildLanes(templates), [templates]);
  const items = useMemo(() => lanes.flatMap((lane) => lane.items), [lanes]);
  const shortlistState = useShortlist(items);
  const likes = useTemplateLikes();
  const { saved, saving, toggle, loading, failed, writeError, retry } = shortlistState;
  const formats = (Object.keys(filters) as Format[]).filter(
    (f) => f === "all" || items.some((item) => item.kind === f),
  );
  const [selected, setFormat] = useState<Format>(initialFormat);
  const format = formats.includes(selected) ? selected : "all";
  const [query, setQuery] = useState("");
  const [shortlist, setShortlist] = useState(false);
  const [preview, setPreview] = useState<
    { items: Item[]; start: number; source?: TemplateAction["source"] } | undefined
  >(() => {
    if (!initialPreview) return;
    const results = items.filter((item) => format === "all" || item.kind === format);
    const start = results.findIndex(
      (item) => item.templateId === initialPreview || item.design.id === initialPreview,
    );
    if (start !== -1) return { items: results, start };
  });
  function closePreview() {
    setPreview(undefined);
    if (initialPreview) {
      const url = new URL(window.location.href);
      url.searchParams.delete("preview");
      window.history.replaceState(null, "", url);
    }
  }
  const notice = likes.error ? (
    <div role="alert" className={styles.notice}>
      {likes.error}
      <button type="button" onClick={likes.retry}>
        Retry
      </button>
    </div>
  ) : (
    (failed || writeError) && (
      <div role="alert" className={styles.notice}>
        {failed
          ? "Couldn’t load your shortlist."
          : "Couldn’t save that change. Tap the bookmark to try again."}
        <button type="button" disabled={saving.length > 0} onClick={retry}>
          Reload shortlist
        </button>
      </div>
    )
  );
  function reaction(item: Item, source: TemplateAction["source"]) {
    const liked = likes.liked.includes(item.templateId);
    const total = likes.count(item.templateId, item.likeCount);
    const description = likeDescription(total, item.starterLikes);
    return (
      <button
        key={item.templateId}
        className={styles.reaction}
        type="button"
        aria-pressed={liked}
        aria-label={"Like " + item.title}
        title={description}
        onClick={() => likes.toggle(item.templateId, templateAction(item, source))}
      >
        <Heart aria-hidden size={16} fill={liked ? "currentColor" : "none"} />
        <LikeCount total={total} />
      </button>
    );
  }
  const bookmark = (item: Item, source: TemplateAction["source"]) => (
    <BookmarkButton
      item={item}
      saved={saved.includes(item.templateId)}
      disabled={loading || failed || saving.includes(item.templateId)}
      toggle={() => toggle(item.templateId, templateAction(item, source))}
    />
  );
  const q = query.toLowerCase().trim();
  const shown = lanes
    .map((lane) => ({
      ...lane,
      items: lane.items.filter((item) => {
        if (shortlist && !saved.includes(item.templateId)) return false;
        if (format !== "all" && item.kind !== format) return false;
        const style = item.kind === "paper" ? item.design.occasion : item.design.style;
        return [lane.title, style, item.title, item.design.description]
          .join(" ")
          .toLowerCase()
          .includes(q);
      }),
    }))
    .filter((lane) => lane.items.length);
  // Freeze the result order while browsing, even if a bookmark is removed in the shortlist.
  const gridSource = shortlist ? "catalogue_shortlist" : q ? "catalogue_search" : "catalogue_grid";
  function openPreview(item: Item, source: TemplateAction["source"] = "catalogue_featured") {
    const results = shown.flatMap((lane) => lane.items);
    const start = results.indexOf(item);
    if (start !== -1) setPreview({ items: results, start, source });
  }

  const featured = featuredItems(items, format);
  const showHero = !shortlist && !q && featured.length > 0;
  function emptyMessage() {
    if (shortlist) {
      if (loading) return "Loading your shortlist…";
      if (failed) return "Your shortlist is unavailable.";
      if (!items.some((item) => saved.includes(item.templateId)))
        return "Tap a bookmark to save a design.";
    }
    return "No matching invitations.";
  }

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
        {formats.includes("video") && (
          <Link
            href="/invitations/videos"
            className={styles.videos}
            onClick={() =>
              track("Clicked Format Tab", { source: "catalogue_header", format: "video" })
            }
          >
            <Clapperboard size={17} aria-hidden />
            Videos
          </Link>
        )}
        <button
          className={styles.saved}
          type="button"
          aria-pressed={shortlist}
          onClick={() => reset(!shortlist)}
        >
          <Bookmark size={20} aria-hidden fill={shortlist ? "currentColor" : "none"} />
          {shortlist ? "Show all" : "Shortlist"}
        </button>
      </header>
      <h1 className="sr-only">Invitation collection</h1>
      {showHero && (
        <Featured
          key={featured.map((item) => item.templateId).join(",")}
          featured={featured}
          previewing={!!preview}
          onPreview={openPreview}
          reaction={(item) => reaction(item, "catalogue_featured")}
          actions={(item) => {
            return (
              <div className={styles.actions}>
                <button type="button" className={styles.preview} onClick={() => openPreview(item)}>
                  {item.kind === "paper" ? (
                    <Eye size={17} aria-hidden />
                  ) : (
                    <Play size={16} fill="currentColor" aria-hidden />
                  )}{" "}
                  Preview
                </button>
                <UseDesign item={item} />
                {bookmark(item, "catalogue_featured")}
              </div>
            );
          }}
        />
      )}
      <div className={styles.gallery}>
        <div className={styles.filters}>
          <div role="group" aria-label="Invitation format" className={styles.formats}>
            {formats.map((f) => (
              <button
                key={f}
                aria-pressed={format === f}
                type="button"
                onClick={() => {
                  setFormat(f);
                  track("Clicked Format Tab", { source: "catalogue", format: f });
                }}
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
        {items.some((item) => item.starterLikes) && (
          <p className={styles.likeNote}>Heart counts include starter likes.</p>
        )}
        {shown.map((lane) => (
          <Shelf key={lane.id} title={lane.title}>
            {lane.items.map((item) => (
              <Tile
                key={item.templateId}
                item={item}
                controls={
                  <>
                    {reaction(item, gridSource)}
                    {bookmark(item, gridSource)}
                  </>
                }
                previewing={!!preview}
                open={() => openPreview(item, gridSource)}
              />
            ))}
          </Shelf>
        ))}
        {!shown.length && (
          <div className={styles.empty}>
            <p role="status">{emptyMessage()}</p>
            <button type="button" onClick={() => reset()}>
              Show all designs
            </button>
          </div>
        )}
      </div>
      {preview && (
        <TemplateReel
          likes={likes}
          {...preview}
          shortlist={shortlistState}
          onClose={closePreview}
        />
      )}
      {!preview && notice}
    </div>
  );
}

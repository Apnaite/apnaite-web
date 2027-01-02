"use client";

import { track, templateAction, type TemplateAction } from "@/lib/analytics";
import { ArrowUpRight, Clapperboard, Eye, Bookmark, Heart, Play, Search, X } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Link } from "@/components/ui/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import type { CatalogueTemplate } from "@/features/templates/catalogue";
import { TemplateReel } from "./template-reel";
import { CardCover } from "../two-page/cover";
import { buildLanes, type Format, type Item } from "./content";
import { catalogueGrid } from "./catalogue-grid";
import { Featured, featuredItems } from "./featured";
import { LikeCount, likeDescription } from "./like-count";
import { useTemplateLikes } from "./use-template-likes";
import { useShortlist } from "./use-shortlist";
import styles from "./collection.module.css";

const filters = {
  all: "All",
  animated: "Animated",
  video: "Videos",
  paper: "Cards",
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
                sizes="(max-width: 600px) 47vw, (max-width: 960px) 30vw, (max-width: 1200px) 23vw, 18vw"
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
        <span className={styles.caption}>{item.title}</span>
      </button>
      {controls}
    </article>
  );
}

type Preview = { items: Item[]; start: number; source?: TemplateAction["source"] };

// Replacing just the catalogue filters preserves attribution, scroll and the way back to home.
function updateFilters(format: Item["kind"], theme?: string) {
  const url = new URL(window.location.href);
  url.searchParams.delete("preview");
  url.searchParams.delete("view");
  url.searchParams.set("format", format);
  if (theme) url.searchParams.set("style", theme);
  else url.searchParams.delete("style");
  window.history.replaceState(null, "", url);
}

export function InvitationCollection({ templates }: { templates: CatalogueTemplate[] }) {
  const { items, byFormat, groups, searchText } = useMemo(
    () => catalogueGrid(buildLanes(templates)),
    [templates],
  );
  const params = useSearchParams();
  const gallery = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const shortlistState = useShortlist(items);
  const likes = useTemplateLikes();
  const { saved, saving, toggle, loading, failed, writeError, retry } = shortlistState;
  const [query, setQuery] = useState("");
  const [shortlist, setShortlist] = useState(false);
  const [savedFormat, setSavedFormat] = useState<Format>("all");
  const [opened, setOpened] = useState<Preview>();

  const formats = (Object.keys(byFormat) as Item["kind"][]).filter((kind) => byFormat[kind].length);
  // Shared previews and dashboard links can identify any format by either its slug or its UUID.
  const id = params.get("preview");
  const shared = id
    ? items.find((item) => item.templateId === id || item.design.id === id)
    : undefined;
  const format =
    shared?.kind ?? formats.find((kind) => kind === params.get("format")) ?? formats[0];
  const collection = byFormat[format] ?? [];
  const stylesAvailable = !shortlist && format === "animated" && groups.length > 0;
  const group = stylesAvailable
    ? groups.find((group) => group.id === params.get("style"))
    : undefined;
  const active = shortlist ? savedFormat : format;
  const tabs: Format[] = shortlist ? ["all", ...formats] : formats;
  const q = query.toLowerCase().trim();
  const results = shortlist
    ? items.filter(
        (item) =>
          (savedFormat === "all" || item.kind === savedFormat) && saved.includes(item.templateId),
      )
    : (group?.items ?? collection);
  const shown = q ? results.filter((item) => searchText.get(item)?.includes(q)) : results;
  const preview =
    opened ?? (shared ? { items: collection, start: collection.indexOf(shared) } : undefined);

  function closePreview() {
    setOpened(undefined);
    if (id) updateFilters(format, group?.id);
  }

  // Keep the controls in view when a visitor refines a long grid from further down the page.
  function resetGrid() {
    if (gallery.current && gallery.current.getBoundingClientRect().top < 0)
      gallery.current.scrollIntoView({ block: "start", behavior: "instant" });
  }

  const activeStyle = group?.id;
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chips.current;
    const selected = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!row || !selected) return;
    row.scrollLeft = selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
  }, [activeStyle, stylesAvailable]);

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
  // The reel follows the exact grid order, even if a design is removed while previewing it.
  const gridSource = shortlist ? "catalogue_shortlist" : q ? "catalogue_search" : "catalogue_grid";
  function openPreview(item: Item, source: TemplateAction["source"] = "catalogue_featured") {
    const slides = source === "catalogue_featured" ? collection : shown;
    const start = slides.indexOf(item);
    if (start !== -1) setOpened({ items: slides, start, source });
  }

  const featured = featuredItems(items, format);
  const showHero = !shortlist && featured.length > 0;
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
    setSavedFormat("all");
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
      <div className={styles.gallery} ref={gallery}>
        <div className={styles.filters}>
          <div className={styles.toolbar}>
            <div role="group" aria-label="Invitation format" className={styles.formats}>
              {tabs.map((f) => (
                <button
                  key={f}
                  aria-pressed={active === f}
                  type="button"
                  onClick={() => {
                    resetGrid();
                    if (shortlist) setSavedFormat(f);
                    else if (f !== "all") updateFilters(f);
                    setQuery("");
                    track("Clicked Format Tab", { source: "catalogue", format: f });
                  }}
                >
                  {filters[f]}
                  {f !== active && f !== "all" && !shortlist && (
                    <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden />
                  )}
                </button>
              ))}
            </div>
            <div className={styles.search}>
              <Search size={17} aria-hidden />
              <input
                ref={search}
                type="search"
                aria-label="Search designs"
                placeholder="Search designs"
                value={query}
                onChange={(e) => {
                  resetGrid();
                  setQuery(e.target.value);
                }}
              />
              <button
                type="button"
                aria-label={query ? "Clear search" : "Close search"}
                onClick={(event) => {
                  setQuery("");
                  resetGrid();
                  search.current?.blur();
                  event.currentTarget.blur();
                }}
              >
                <X size={16} aria-hidden />
              </button>
            </div>
          </div>
          {stylesAvailable && (
            <div className={styles.chips} role="group" aria-label="Design style" ref={chips}>
              {[{ id: "", title: "All" }, ...groups].map(({ id, title }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={(activeStyle ?? "") === id}
                  onClick={() => {
                    resetGrid();
                    updateFilters(format, id);
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={styles.summary}>
          <span role="status">
            {shown.length} {shortlist && "saved "}
            {shown.length === 1 ? "design" : "designs"}
          </span>
          {shown.length > 0 && (
            <>
              <span className="pointer-fine:hidden">Tap to preview</span>
              <span className="hidden pointer-fine:inline">Click to preview</span>
            </>
          )}
        </div>
        <div className={styles.grid}>
          {shown.map((item) => (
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
        </div>
        {!shown.length && (
          <div className={styles.empty}>
            <p role="status">{emptyMessage()}</p>
            <button
              type="button"
              onClick={() => {
                if (shortlist) reset();
                else {
                  setQuery("");
                  resetGrid();
                }
                if (format) updateFilters(format);
              }}
            >
              Show all designs
            </button>
          </div>
        )}
        {items.some((item) => item.starterLikes) && (
          <p className={styles.likeNote}>Heart counts include starter likes.</p>
        )}
      </div>
      {preview && (
        <TemplateReel
          likes={likes}
          {...preview}
          fullPreview={params.get("view") === "full" ? shared?.design.id : undefined}
          shortlist={shortlistState}
          onClose={closePreview}
        />
      )}
      {!preview && notice}
    </div>
  );
}

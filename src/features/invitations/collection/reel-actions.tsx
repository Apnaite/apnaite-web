import { routes } from "@/config/routes";
import { track, type TemplateAction } from "@/lib/analytics";
import { ArrowUpRight, Bookmark, Expand, Heart, PencilLine, Play, Send } from "lucide-react";
import { Link } from "@/components/ui/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { likeDescription, LikeCount } from "./like-count";
import type { Item } from "./content";
import type { useShortlist } from "./use-shortlist";
import styles from "./template-reel.module.css";

// Only delay the single tap on media. The controls and keyboard respond immediately.
export function TapSurface({
  onLike,
  toggle,
  playing,
}: {
  onLike: () => void;
  toggle?: () => void;
  playing?: boolean;
}) {
  const tap = useRef<{ timer: number; x: number; y: number } | undefined>(undefined);
  const [burst, setBurst] = useState(0);

  useEffect(() => () => window.clearTimeout(tap.current?.timer), []);

  function handleTap(event: MouseEvent) {
    if (event.detail === 0) {
      toggle?.();
      return;
    }
    const { clientX: x, clientY: y } = event;
    const last = tap.current;
    if (last) {
      window.clearTimeout(last.timer);
      tap.current = undefined;
      if (Math.hypot(x - last.x, y - last.y) < 50) {
        onLike();
        setBurst((n) => n + 1);
        return;
      }
    }
    const timer = window.setTimeout(() => {
      tap.current = undefined;
      toggle?.();
    }, 300);
    tap.current = { timer, x, y };
  }

  return (
    <>
      {toggle ? (
        <button
          type="button"
          className={styles.toggle}
          aria-label={playing ? "Pause preview" : "Play preview"}
          onClick={handleTap}
        >
          {!playing && (
            <span>
              <Play size={25} fill="currentColor" />
            </span>
          )}
        </button>
      ) : (
        <div aria-hidden className={styles.toggle} onClick={handleTap} />
      )}
      {burst > 0 && (
        <span key={burst} aria-hidden className={styles.burst}>
          <Heart fill="currentColor" strokeWidth={1} />
        </span>
      )}
    </>
  );
}

function ShareDesign({ item, context }: { item: Item; context: () => TemplateAction }) {
  const [feedback, setFeedback] = useState<string>();
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(undefined), 2400);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function share() {
    const link = new URL(
      routes.templateReel(item.templateId, "shared_reel"),
      window.location.origin,
    );
    track("Clicked Template Share", {
      ...context(),
      via: typeof navigator.share === "function" ? "native" : "copy",
    });
    const data = { title: item.title + " · Apnaite", url: link.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link.href);
      setFeedback("Link copied");
    } catch {
      window.prompt("Copy this template link", link.href);
    }
  }

  return (
    <button type="button" aria-label="Share template" title="Share template" onClick={share}>
      <Send aria-hidden />
      Share
      {feedback && (
        <span role="status" className={styles.feedback}>
          {feedback}
        </span>
      )}
    </button>
  );
}

export function ReelActions({
  preview,
  item,
  art,
  liked,
  total,
  toggle,
  context,
  shortlist,
}: {
  item: Item;
  preview?: "quick" | "full";
  art: string;
  liked: boolean;
  total: number;
  toggle: () => void;
  context: () => TemplateAction;
  shortlist: ReturnType<typeof useShortlist>;
}) {
  const { templateId, title, kind } = item;
  const saved = shortlist.saved.includes(templateId);

  function openFullPreview() {
    track("Opened Template", context());
    const url = new URL(window.location.href);
    url.searchParams.set("preview", item.design.id);
    url.searchParams.set("view", "full");
    window.history.pushState({ fromQuickPreview: true }, "", url);
  }
  return (
    <>
      {preview ? (
        <>
          <h2
            className={styles.title}
            id="preview-title"
            aria-live="polite"
            data-length={title.length >= 15 ? "long" : title.length > 10 ? "medium" : undefined}
          >
            {title}
          </h2>
          <div className={styles.actions}>
            {preview === "quick" && (
              <button type="button" onClick={openFullPreview}>
                <Expand size={17} aria-hidden />
                Full preview
              </button>
            )}
            <Link
              href={item.design.editor}
              prefetch={false}
              onClick={() => track("Clicked Use", context())}
            >
              Use this design <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </>
      ) : (
        <div className={styles.details}>
          <div className={styles.identity}>
            <span
              className={styles.avatar}
              data-initial={kind === "paper" ? title[0] : undefined}
              aria-hidden
              style={{ backgroundImage: "url(" + art + ")" }}
            />
            <h2 id="preview-title" aria-live="polite">
              {title}
            </h2>
            {kind === "video" ? (
              <a
                onClick={() => track("Opened Template", context())}
                href={item.design.video}
                target="_blank"
                rel="noopener"
                aria-label="Open video"
              >
                Open
              </a>
            ) : (
              <Link
                onClick={() => track("Opened Template", context())}
                href={item.design.guest}
                prefetch={false}
                aria-label="Open invitation"
              >
                Open
              </Link>
            )}
          </div>
          <p>{item.design.description}</p>
        </div>
      )}
      <div className={styles.rail}>
        <button
          type="button"
          className={styles.like}
          aria-label={"Like " + title}
          title={likeDescription(total, item.starterLikes)}
          aria-pressed={liked}
          onClick={toggle}
        >
          <Heart aria-hidden fill={liked ? "currentColor" : "none"} />
          <LikeCount total={total} />
        </button>
        {!preview && (
          <Link
            onClick={() => track("Clicked Use", context())}
            href={item.design.editor}
            prefetch={false}
            aria-label={kind === "video" ? "Use this video" : "Use this design"}
          >
            <PencilLine aria-hidden />
            Use
          </Link>
        )}
        {!preview && <ShareDesign item={item} context={context} />}
        <button
          type="button"
          title={saved ? "Remove from shortlist" : "Add to shortlist"}
          aria-label={"Shortlist " + title}
          aria-pressed={saved}
          disabled={shortlist.loading || shortlist.failed || shortlist.saving.includes(templateId)}
          onClick={() => shortlist.toggle(templateId, context())}
        >
          <Bookmark aria-hidden fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </button>
        {preview && <ShareDesign item={item} context={context} />}
      </div>
    </>
  );
}

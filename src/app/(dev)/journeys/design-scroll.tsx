"use client";

import { ArrowDown, ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SampleDesignContext } from "@/features/invitations/components/editor-preview";
import s from "./design-scroll.module.css";

type Design = { id: string; title: string; invitation: ReactNode };
const number = (n: number) => String(n).padStart(2, "0");

export function DesignScroll({ designs, start }: { designs: Design[]; start: number }) {
  // Each invitation owns the document scroll, its music, and the #journey anchor.
  // Keep only the current one mounted, including when moving between groups.
  const [index, setIndex] = useState(start);
  const stage = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const advance = useRef(false);
  const current = designs[index];
  const next = designs[index + 1];

  function show(i: number) {
    if (i === index || !designs[i]) return;
    advance.current = true;
    setIndex(i);
  }

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);

  useEffect(() => {
    // The first cover waits for the viewer. Continuing past a thank-you
    // counts as the gesture that starts the next cover. Kashti starts itself.
    if (!advance.current) return;
    const frame = requestAnimationFrame(() => {
      const waiting = stage.current?.querySelector("[data-waiting]");
      const opener = waiting?.querySelector<HTMLButtonElement>(
        'button[aria-expanded="false"][aria-controls], button[data-open-invitation]',
      );
      opener?.click();
    });
    return () => cancelAnimationFrame(frame);
  }, [index]);

  useEffect(() => {
    const marker = end.current;
    if (!marker || !next) return;
    // The marker sits below the full finale so it remains possible to stop,
    // read the thank-you and use Replay. Scroll a little further to continue.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      advance.current = true;
      setIndex(index + 1);
    });
    observer.observe(marker);
    return () => observer.disconnect();
  }, [index, next]);

  return (
    <div className={s.collection}>
      <nav className={s.toolbar} aria-label="Invitation designs">
        <button
          type="button"
          aria-label="Previous design"
          disabled={!index}
          onClick={() => show(index - 1)}
        >
          <ChevronLeft size={19} />
        </button>
        <label className={s.picker}>
          <span aria-live="polite" aria-atomic="true">
            <small>
              {number(index + 1)} / {designs.length}
            </small>
            <strong>{current.title}</strong>
          </span>
          <ChevronDown aria-hidden size={14} />
          <select
            value={index}
            aria-label="Jump to design"
            onKeyDown={(event) => event.stopPropagation()}
            onChange={(event) => show(Number(event.target.value))}
          >
            {designs.map((design, i) => (
              <option key={design.id} value={i}>
                {number(i + 1)} · {design.title}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-label="Next design"
          disabled={!next}
          onClick={() => show(index + 1)}
        >
          <ChevronRight size={19} />
        </button>
      </nav>
      <div className={s.stage} key={current.id} ref={stage} data-preview={current.id}>
        <SampleDesignContext value={current.id}>{current.invitation}</SampleDesignContext>
      </div>
      <div className={s.after} key={"after-" + current.id}>
        {next ? (
          <>
            <button type="button" onClick={() => show(index + 1)}>
              <span
                className={s.thumb}
                style={{ backgroundImage: "url(/images/invitation-previews/" + next.id + ".webp)" }}
              />
              <span>
                <small>
                  Up next · {number(index + 2)} / {designs.length}
                </small>
                <strong>{next.title}</strong>
                <span className={s.hint}>
                  Keep scrolling <ArrowDown size={15} />
                </span>
              </span>
            </button>
            <span ref={end} className={s.marker} />
          </>
        ) : (
          <button type="button" onClick={() => show(0)}>
            <RotateCcw size={24} />
            <span>
              <small>End of collection</small>
              <strong>Start again</strong>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

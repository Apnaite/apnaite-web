"use client";

import { ArrowUpRight, Play, Square } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import type { InvitationTemplate } from "./content";
import styles from "./template-grid.module.css";

type PreviewId = InvitationTemplate["id"];
type Playback = {
  element: HTMLVideoElement;
  mode: "hover" | "manual" | "scroll";
};

function release(element: HTMLVideoElement) {
  element.pause();
  element.removeAttribute("src");
  element.load();
}

export function TemplateGrid({
  templates,
  scrollPreviewId,
}: {
  templates: readonly InvitationTemplate[];
  scrollPreviewId?: PreviewId;
}) {
  const grid = useRef<HTMLUListElement>(null);
  const playback = useRef<Playback | null>(null);
  const scrolledPreview = useRef<PreviewId | null>(null);
  const [requested, setRequested] = useState<PreviewId | null>(null);
  const [playing, setPlaying] = useState<PreviewId | null>(null);
  const [status, setStatus] = useState("");

  const stop = useCallback((element?: HTMLVideoElement) => {
    const current = playback.current;
    if (!current || (element && current.element !== element)) return;
    playback.current = null;
    release(current.element);
    setRequested(null);
    setPlaying(null);
  }, []);

  const begin = useCallback(
    (template: InvitationTemplate, element: HTMLVideoElement, mode: Playback["mode"]) => {
      if (document.hidden || playback.current?.element === element) return;
      if (template.id === scrollPreviewId) scrolledPreview.current = template.id;
      stop();
      setStatus("");

      const next: Playback = { element, mode };
      playback.current = next;
      setRequested(template.id);
      // Load only when the preview is requested, including muted inline playback on scroll.
      element.src = template.video;
      element.muted = true;
      void element.play().catch(() => {
        if (playback.current !== next) return;
        stop(element);
        if (mode === "manual") setStatus(`The walkthrough for ${template.title} could not play.`);
      });
    },
    [scrollPreviewId, stop],
  );

  useEffect(() => {
    const list = grid.current;
    if (!list) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      const current = playback.current;
      if (
        current &&
        entries.some((entry) => entry.target === current.element && !entry.isIntersecting)
      ) {
        stop(current.element);
      }
    });
    list.querySelectorAll("video").forEach((video) => observer.observe(video));

    const onVisibility = () => {
      if (document.hidden) stop();
    };
    const onMotionPreference = () => {
      if (reduced.matches && playback.current?.mode !== "manual") stop();
    };

    const onPageHide = () => stop();

    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onMotionPreference);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotionPreference);
      window.removeEventListener("pagehide", onPageHide);
      const current = playback.current;
      playback.current = null;
      if (current) release(current.element);
    };
  }, [stop, templates]);

  useEffect(() => {
    if (!scrollPreviewId || scrolledPreview.current === scrollPreviewId) return;
    const template = templates.find((item) => item.id === scrollPreviewId);
    const element = grid.current?.querySelector<HTMLVideoElement>("video[data-scroll-preview]");
    if (!template || !element) return;

    const compact = window.matchMedia("(max-width: 42rem), (hover: none) and (pointer: coarse)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let previous = Math.max(0, window.scrollY);

    function onScroll() {
      const current = Math.max(0, window.scrollY);
      const down = current > previous;
      previous = current;
      if (!down || !compact.matches || reduced.matches || document.hidden) return;
      if (!element || !template || playback.current || scrolledPreview.current === template.id)
        return;

      // A compact viewport need only show half of the space the poster could occupy.
      const { top, bottom, height } = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const exposed = Math.min(bottom, viewport) - Math.max(top, 0);
      if (exposed <= 0 || exposed < Math.min(height, viewport) * 0.55) return;

      window.removeEventListener("scroll", onScroll);
      begin(template, element, "scroll");
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [begin, scrollPreviewId, templates]);

  return (
    <>
      <ul ref={grid} className={styles.grid}>
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            scrollPreview={template.id === scrollPreviewId}
            requested={requested === template.id}
            playing={playing === template.id}
            begin={begin}
            stop={stop}
            onPlaying={(element) => {
              if (playback.current?.element === element) setPlaying(template.id);
            }}
            onFailure={(element) => {
              if (playback.current?.element !== element) return;
              const manual = playback.current.mode === "manual";
              stop(element);
              if (manual) setStatus(`The walkthrough for ${template.title} could not load.`);
            }}
          />
        ))}
      </ul>
      <p className="sr-only" role="status">
        {status}
      </p>
    </>
  );
}

function TemplateCard({
  template,
  scrollPreview,
  requested,
  playing,
  begin,
  stop,
  onPlaying,
  onFailure,
}: {
  template: InvitationTemplate;
  scrollPreview: boolean;
  requested: boolean;
  playing: boolean;
  begin: (template: InvitationTemplate, element: HTMLVideoElement, mode: Playback["mode"]) => void;
  stop: (element: HTMLVideoElement) => void;
  onPlaying: (element: HTMLVideoElement) => void;
  onFailure: (element: HTMLVideoElement) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);

  function onPointerEnter(event: PointerEvent) {
    if (
      video.current &&
      event.pointerType === "mouse" &&
      window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      begin(template, video.current, "hover");
    }
  }

  function stopCurrent() {
    if (video.current) stop(video.current);
  }

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (requested) stop(element);
    else begin(template, element, "manual");
  }

  return (
    <li
      className={styles.card}
      onPointerEnter={onPointerEnter}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) stopCurrent();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") stopCurrent();
      }}
    >
      <Link
        href={template.guest}
        className={styles.link}
        aria-label={`Open ${template.title} invitation`}
      >
        <span className={styles.frame}>
          <Image
            src={template.poster}
            alt=""
            fill
            sizes="(min-width: 76rem) 18rem, (min-width: 52rem) 23rem, (min-width: 42rem) 44vw, 90vw"
            className={styles.poster}
          />
          <video
            ref={video}
            muted
            playsInline
            preload="none"
            aria-hidden
            className={styles.video}
            data-scroll-preview={scrollPreview || undefined}
            data-playing={playing ? "true" : undefined}
            onPlaying={(event) => onPlaying(event.currentTarget)}
            onEnded={stopCurrent}
            onError={(event) => onFailure(event.currentTarget)}
          />
        </span>
        <span className={styles.title}>{template.title}</span>
      </Link>
      <div className={styles.actions}>
        <Link
          href={template.editor}
          className={styles.create}
          aria-label={`Use this design: ${template.title}`}
        >
          Use this design <ArrowUpRight size={15} aria-hidden />
        </Link>
        <button
          type="button"
          className={styles.control}
          aria-label={`${requested ? "Stop" : "Play"} ${template.title} walkthrough`}
          onClick={togglePlayback}
        >
          {requested ? <Square size={15} aria-hidden /> : <Play size={16} aria-hidden />}
          <span>{requested ? "Stop video" : "Play video"}</span>
        </button>
      </div>
    </li>
  );
}

"use client";

import { Play, Square } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import type { InvitationTemplate } from "./content";
import styles from "./template-grid.module.css";

type PreviewId = InvitationTemplate["id"];
type Playback = {
  element: HTMLVideoElement;
  mode: "hover" | "manual";
};

function release(element: HTMLVideoElement) {
  element.pause();
  element.removeAttribute("src");
  element.load();
}

export function TemplateGrid({ templates }: { templates: readonly InvitationTemplate[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const playback = useRef<Playback | null>(null);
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
      if (reduced.matches && playback.current?.mode === "hover") stop();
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

  function begin(template: InvitationTemplate, element: HTMLVideoElement, mode: Playback["mode"]) {
    if (document.hidden || playback.current?.element === element) return;
    stop();
    setStatus("");

    const next: Playback = { element, mode };
    playback.current = next;
    setRequested(template.id);
    // Assign the source and attempt playback inside the interaction so mobile can allow it.
    element.src = template.video;
    element.muted = true;
    void element.play().catch(() => {
      if (playback.current !== next) return;
      stop(element);
      if (mode === "manual") setStatus(`The walkthrough for ${template.title} could not play.`);
    });
  }

  return (
    <>
      <ul ref={grid} className={styles.grid}>
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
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
  requested,
  playing,
  begin,
  stop,
  onPlaying,
  onFailure,
}: {
  template: InvitationTemplate;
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
            sizes="(min-width: 62rem) 22rem, (min-width: 42rem) 44vw, 90vw"
            className={styles.poster}
          />
          <video
            ref={video}
            muted
            playsInline
            preload="none"
            aria-hidden
            className={styles.video}
            data-playing={playing ? "true" : undefined}
            onPlaying={(event) => onPlaying(event.currentTarget)}
            onEnded={stopCurrent}
            onError={(event) => onFailure(event.currentTarget)}
          />
        </span>
        <span className={styles.title}>{template.title}</span>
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
    </li>
  );
}

"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { googleClientId } from "@/config/features";

import styles from "./login.module.css";

type GoogleId = {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
};

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

/** Browsers built into other apps. Google refuses to sign anyone in there. */
function inAppBrowser() {
  return /Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(navigator.userAgent);
}

const never = () => () => {};

type Props = {
  /** Gets the ID token once the visitor has chosen a Google account. */
  onCredential: (credential: string) => void;
  /** While the API checks the token. */
  busy: boolean;
};

/** Google's own sign-in button, which Google draws and which opens the account chooser. */
export function GoogleButton({ onCredential, busy }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const blocked = useSyncExternalStore(never, inAppBrowser, () => false);
  const handler = useRef(onCredential);
  useEffect(() => {
    handler.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const google = window.google?.accounts?.id;
    const parent = slot.current;
    if (!ready || blocked || !google || !parent) return;
    google.initialize({
      client_id: googleClientId,
      callback: ({ credential }) => handler.current(credential),
    });
    // Scale the whole native button uniformly from 32px to 48px.
    // Keep enough room for Google's label on narrow phones.
    let lastWidth = 0;
    const observer = new ResizeObserver(([entry]) => {
      const available = entry.contentRect.width;
      const scale = Math.min(1.5, available / 210);
      if (!scale) return;
      const width = Math.min(400, Math.floor(available / scale));
      parent.style.setProperty("--google-scale", String(scale));
      if (width < 200 || width === lastWidth) return;
      lastWidth = width;
      parent.replaceChildren();
      const mount = document.createElement("div");
      mount.style.width = width + "px";
      parent.append(mount);
      google.renderButton(mount, {
        type: "standard",
        theme: "outline",
        // Medium keeps the generic label even for returning Google accounts.
        size: "medium",
        logo_alignment: "center",
        text: "continue_with",
        width,
      });
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [ready, blocked]);

  // Chrome can pan its emulated visual viewport into the oversized preview
  // frame even if the document itself has no scroll range.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !ready || blocked) return;
    const page = slot.current?.closest("main");
    const viewport = window.visualViewport;
    if (!page || !viewport) return;

    function update() {
      if (!page || !viewport) return;
      page.toggleAttribute(
        "data-preview-fits",
        viewport.scale === 1 && page.getBoundingClientRect().height <= viewport.height + 1,
      );
    }
    // A wheel gesture can pan Chrome's visual viewport even with touch-action
    // set. Only intercept that gesture while this preview fits at normal zoom.
    const emulation = window.matchMedia("(pointer: coarse) and (min-resolution: 1.25dppx)");
    function preventPreviewPan(event: WheelEvent) {
      if (
        emulation.matches &&
        page?.hasAttribute("data-preview-fits") &&
        viewport?.scale === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        event.cancelable
      ) {
        event.preventDefault();
      }
    }
    window.addEventListener("wheel", preventPreviewPan, { passive: false });
    const observer = new ResizeObserver(update);
    observer.observe(page);
    viewport.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", preventPreviewPan);
      viewport.removeEventListener("resize", update);
      page.removeAttribute("data-preview-fits");
    };
  }, [ready, blocked]);

  if (blocked) {
    return (
      <p className={styles.notice} role="status">
        Google doesn&rsquo;t allow sign-in inside this app. Open the menu and choose{" "}
        <strong>Open in browser</strong>, then sign in there.
      </p>
    );
  }

  return (
    <div className={styles.google} aria-busy={busy}>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div
        ref={slot}
        className={styles.googleSlot}
        data-local-preview={process.env.NODE_ENV === "development" || undefined}
        inert={busy}
      />
      {busy && <p role="status">Signing you in…</p>}
      {failed && (
        <p className={styles.notice} role="alert">
          Google sign-in couldn&rsquo;t load. Check your connection or ad blocker, then reload the
          page.
        </p>
      )}
    </div>
  );
}

"use client";

import NextLink, { useLinkStatus } from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";

/** A page that opens sooner than this shows no loader, so quick taps don't flicker. */
const delay = 100;

type LinkProps = ComponentProps<typeof NextLink>;

/**
 * next/link that shows its tap was received: it dips while pressed, then shows a loader on
 * itself and a gold line at the top of the screen until the next page opens. Use it instead of
 * next/link everywhere in the app. The look is in src/styles/feedback.css.
 */
export function Link({ ref, children, ...props }: LinkProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const setAnchor = useCallback(
    (element: HTMLAnchorElement | null) => {
      anchor.current = element;
      if (typeof ref === "function") return ref(element);
      if (ref) ref.current = element;
    },
    [ref],
  );

  return (
    <NextLink ref={setAnchor} data-press {...props}>
      {children}
      <LinkLoader anchor={anchor} />
    </NextLink>
  );
}

/** Pictures get a round loader, buttons swap their text for one, text links only fade. */
function loaderFor(element: HTMLElement) {
  const { width, height } = element.getBoundingClientRect();
  if (width >= 120 && height >= 120) return "card";
  const { backgroundColor, backgroundImage, borderTopWidth } = getComputedStyle(element);
  const filled = !/^(transparent|rgba\(.*, 0\))$/.test(backgroundColor);
  return filled || backgroundImage !== "none" || borderTopWidth !== "0px" ? "button" : "text";
}

function LinkLoader({ anchor }: { anchor: { readonly current: HTMLAnchorElement | null } }) {
  const { pending } = useLinkStatus();
  const [host, setHost] = useState<Element | null>(null);

  useEffect(() => {
    const element = anchor.current;
    if (!pending || !element) return;
    const timer = window.setTimeout(() => {
      element.setAttribute("data-pending", loaderFor(element));
      // An open dialog covers everything outside it.
      setHost(element.closest("dialog") ?? document.body);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      element.removeAttribute("data-pending");
      setHost(null);
    };
  }, [anchor, pending]);

  if (!host) return null;
  return (
    <>
      <i data-loader aria-hidden />
      {createPortal(
        <div data-page-loader role="status">
          <span className="sr-only">Loading…</span>
        </div>,
        host,
      )}
    </>
  );
}

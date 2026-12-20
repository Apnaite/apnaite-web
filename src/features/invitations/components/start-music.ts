// The opening animation can consume the first wheel or swipe without moving the page.
// Listen in the invitation and its same-origin preview / stationery frames.
export function startOnInvitationScroll(player: HTMLAudioElement, onBlocked: () => void) {
  const controller = new AbortController();
  const { signal } = controller;
  const options = { capture: true, passive: true, signal };
  const watched = new WeakSet<Document>();
  let attempted = false;

  function start() {
    if (signal.aborted || document.hidden || !player.paused) return;
    attempted = true;
    void player.play().catch((error) => {
      if (!signal.aborted && error.name !== "AbortError") onBlocked();
    });
  }

  function scroll() {
    if (!attempted) start();
  }

  function watch(doc: Document | null) {
    if (!doc || watched.has(doc)) return;
    watched.add(doc);
    doc.addEventListener(
      "wheel",
      (event) => {
        if (!event.ctrlKey && !event.metaKey && event.deltaY > Math.abs(event.deltaX)) scroll();
      },
      options,
    );
    doc.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length === 1) scroll();
      },
      options,
    );
    doc.addEventListener(
      "keydown",
      (event) => {
        if (
          ["ArrowDown", "PageDown", "End", " "].includes(event.key) &&
          !(event.target as Element)?.closest?.("select, input, textarea, button")
        )
          scroll();
      },
      options,
    );
    doc.addEventListener(
      "scroll",
      () => {
        if ((doc.defaultView?.scrollY ?? 0) > 0) scroll();
      },
      options,
    );
    // Browsers may require a click or touch release to play audible media.
    doc.addEventListener(
      "touchend",
      (event) => {
        if (attempted && !(event.target as Element)?.closest?.("button, a, select")) start();
      },
      options,
    );
    doc.addEventListener(
      "click",
      (event) => {
        const target = event.target as Element;
        if (target.closest?.("a, select, input, [data-music-control]")) return;
        if (
          target.closest?.("[data-open-invitation]") ||
          (attempted && !target.closest?.("button"))
        )
          start();
      },
      options,
    );
    // Stationery can mount after a compressed guest link finishes decoding.
    const selector = "iframe[data-invitation-frame]";
    doc.addEventListener(
      "load",
      (event) => {
        const frame = event.target as HTMLIFrameElement;
        if (frame.matches?.(selector)) watch(frame.contentDocument);
      },
      options,
    );
    for (const frame of doc.querySelectorAll<HTMLIFrameElement>(selector))
      watch(frame.contentDocument);
  }

  // Once playing (including manual play), further scrolling must respect a pause.
  const stopListening = () => controller.abort();
  player.addEventListener("play", stopListening, { signal });
  watch(document);
  return stopListening;
}

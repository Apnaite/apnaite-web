import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * The editor shows a design in a frame beside the form (`/i/<design>?editorPreview=1`) and the
 * two talk with postMessage:
 *
 *   editor → frame   the invitation as typed so far, and which part to bring into view
 *   frame → editor   which part the host scrolled to, so the form shows its fields
 *
 * A design marks its parts with `data-editor-section="cover"` (several names allowed, in the
 * order they appear). Nothing here runs on a guest's invitation.
 */
export const editorSections = ["cover", "family", "functions", "venue", "extras"] as const;
export type EditorSection = (typeof editorSections)[number];

export type EditorMessage = {
  source: "apnaite-editor";
  invitation?: unknown;
  section?: EditorSection;
  /** Optional focus within a section, such as an individual function ID. */
  target?: string;
  /** How much of the frame's height is showing, from the top: a phone's sheet covers the rest. */
  visible?: number;
};

export type PreviewMessage =
  | { source: "apnaite-preview"; type: "ready" }
  | { source: "apnaite-preview"; type: "section"; section: EditorSection };

export const editorPreviewQuery = "?editorPreview=1";

function subscribe() {
  return () => undefined;
}

function readPreview() {
  return (
    window.parent !== window &&
    new URLSearchParams(window.location.search).get("editorPreview") === "1"
  );
}

/** True inside the editor's preview frame. Openings play by themselves there. */
export function useIsEditorPreview() {
  return useSyncExternalStore(subscribe, readPreview, () => false);
}

function readInvitationFrame() {
  return window.frameElement?.hasAttribute("data-invitation-frame") ?? false;
}

/** Check synchronously before a guest request, even during the first frame of hydration. */
export function isPreviewFrame() {
  return readPreview() || readInvitationFrame();
}

// Both the catalogue and the editor's final review show the real invitation.
// The parent frame owns navigation and music, while the invitation keeps its opening.
export function useIsInvitationFrame() {
  return useSyncExternalStore(subscribe, readInvitationFrame, () => false);
}

// The development collection can try saved replies without touching a guest's invitation.
export const SampleDesignContext = createContext("");

export function useGuestMode(sample: boolean) {
  const editing = useIsEditorPreview();
  const reviewing = useIsInvitationFrame();
  const design = useContext(SampleDesignContext);
  const framed = editing || reviewing;
  return { framed, preview: sample || framed, sampleDesign: sample && !framed ? design : "" };
}

function sectionsOf(element: HTMLElement) {
  return (element.dataset.editorSection ?? "").split(/\s+/).filter(Boolean) as EditorSection[];
}

function markedElements() {
  return [...document.querySelectorAll<HTMLElement>("[data-editor-section]")];
}

/**
 * Brings an element to the top of whatever scrolls it: a dialog, an inner panel or the page.
 * Not scrollIntoView, which would also scroll the editor's own page around the frame.
 */
function scrollTo(target: HTMLElement, behavior: ScrollBehavior, inset = 0) {
  const top = target.getBoundingClientRect().top - inset;
  for (let box = target.parentElement; box && box !== document.body; box = box.parentElement) {
    if (box === document.documentElement) break;
    const scrolls = /auto|scroll/.test(getComputedStyle(box).overflowY);
    if (scrolls && box.scrollHeight > box.clientHeight) {
      box.scrollTo({ top: box.scrollTop + top - box.getBoundingClientRect().top, behavior });
      return;
    }
  }
  window.scrollTo({ top: window.scrollY + top, behavior });
}

function toParent(message: PreviewMessage) {
  window.parent.postMessage(message, window.location.origin);
}

/**
 * Inside the preview frame: the invitation the editor last sent (null until the first one
 * arrives). Also scrolls to the part the editor asks for and reports the part in view.
 */
export function useEditorPreviewDetails<T>(validate: (value: unknown) => T | null) {
  const active = useIsEditorPreview();
  const [invitation, setInvitation] = useState<T | null>(null);
  const pendingTarget = useRef<(() => void) | undefined>(undefined);

  // Optional sections can appear and functions can move as the host types.
  // Follow the active target until they scroll the preview themselves.
  useEffect(() => {
    pendingTarget.current?.();
  }, [invitation]);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.dataset.editorPreview = "";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let current: EditorSection = "cover";
    let retry: number | undefined;
    let frame = 0;
    // Only the host's own scrolling changes the form: a jump the editor asked for never echoes.
    let hostScrollingUntil = 0;
    let visible = 1;
    const editorFrame = window.frameElement as HTMLIFrameElement | null;
    const guided = editorFrame?.dataset.guidedPreview;
    let followField = false;
    let activeFocus: string | undefined;
    let resizeTimer: number | undefined;

    // The phone editor shows a window onto the cover. Keep the couple in that
    // window when the keyboard opens, without scaling down the invitation.
    function centerNames() {
      if (guided !== "portrait" || current !== "cover") return;
      const cover = document.querySelector<HTMLElement>('[data-editor-section="cover"]');
      const names =
        cover?.querySelector<HTMLElement>("[data-couple]") ?? cover?.querySelector("h1");
      if (!cover || !names || !editorFrame) return;
      const rect = names.getBoundingClientRect();
      if (!rect.height) return;
      const center = rect.top - cover.getBoundingClientRect().top + rect.height / 2;
      editorFrame.style.setProperty("--preview-center", center + "px");
    }

    function resize() {
      if (!followField) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => show(current, activeFocus, 0, true), 100);
    }

    function show(section: EditorSection, focus?: string, attempt = 0, realign = false) {
      window.clearTimeout(retry);
      pendingTarget.current = undefined;
      current = section;
      activeFocus = focus;
      followField = true;
      hostScrollingUntil = 0;
      // Drawn, or waiting in a details dialog that opens below.
      const target = focus
        ? Array.from(document.querySelectorAll<HTMLElement>("[data-editor-target]")).find(
            (element) => element.dataset.editorTarget === focus,
          )
        : markedElements().find(
            (element) =>
              sectionsOf(element).includes(section) &&
              (element.getClientRects().length > 0 || element.closest("dialog:not([open])")),
          );
      if (!target) {
        // The part may not be drawn yet (the invitation is still arriving).
        if (focus) pendingTarget.current = () => show(section, focus);
        else if (attempt < 8)
          retry = window.setTimeout(() => show(section, focus, attempt + 1), 250);
        return;
      }
      const dialog = target.closest("dialog");
      for (const open of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) {
        if (open !== dialog) open.close();
      }
      if (dialog && !dialog.open) dialog.showModal();
      const behavior = reducedMotion.matches || realign ? "instant" : "smooth";
      if (guided && section === "cover") {
        centerNames();
        pendingTarget.current = centerNames;
      }
      // Function art can occupy the entire short viewport. Frame its title,
      // date and time, and keep following the same ID when dates reorder.
      if (guided && section === "functions" && focus) {
        pendingTarget.current = () => show(section, focus, 0, true);
      }
      if (guided && window.innerHeight < 520 && section !== "cover") {
        const heading = target.querySelector<HTMLElement>(section === "functions" ? "h3" : "h2");
        if (heading) {
          scrollTo(heading, behavior, window.innerHeight * 0.34 - heading.offsetHeight / 2);
          return;
        }
      }
      scrollTo(target, behavior);
    }

    /** The part crossing a line two fifths down what shows of the frame, else the nearest one. */
    function inView(): EditorSection | null {
      const line = window.innerHeight * visible * 0.4;
      let crossing: HTMLElement | null = null;
      let nearest: HTMLElement | null = null;
      let distance = Infinity;
      let inDialog = false;
      for (const element of markedElements()) {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        // An open details dialog covers the page behind it.
        const modal = element.closest("dialog[open]") !== null;
        if (inDialog && !modal) continue;
        if (modal && !inDialog) {
          inDialog = true;
          crossing = nearest = null;
          distance = Infinity;
        }
        if (rect.top <= line && rect.bottom >= line) {
          crossing = element;
        } else {
          const gap = Math.min(Math.abs(rect.top - line), Math.abs(rect.bottom - line));
          if (gap < distance) {
            distance = gap;
            nearest = element;
          }
        }
      }
      const element = crossing ?? nearest;
      if (!element) return null;
      const sections = sectionsOf(element);
      return sections.includes(current) ? current : (sections[0] ?? null);
    }

    function report() {
      frame = 0;
      const section = inView();
      if (!section || section === current) return;
      current = section;
      toParent({ source: "apnaite-preview", type: "section", section });
    }

    function queueReport() {
      if (!frame && performance.now() < hostScrollingUntil) frame = requestAnimationFrame(report);
    }

    function hostInput() {
      window.clearTimeout(resizeTimer);
      followField = false;
      pendingTarget.current = undefined;
      hostScrollingUntil = performance.now() + 1000;
    }

    function click(event: MouseEvent) {
      // A preview never leaves the page: links to maps, WhatsApp and other pages do nothing.
      if (event.target instanceof Element && event.target.closest("a[href]")) {
        event.preventDefault();
      }
      // A button may have opened or closed the details dialog.
      hostInput();
      window.setTimeout(queueReport, 80);
    }

    function submit(event: SubmitEvent) {
      const form = event.target instanceof HTMLFormElement ? event.target : null;
      if (form?.method !== "dialog") event.preventDefault();
    }

    function message(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== window.location.origin) return;
      const data = event.data as Partial<EditorMessage> | null;
      if (!data || data.source !== "apnaite-editor") return;
      if (data.invitation !== undefined) {
        const valid = validate(data.invitation);
        if (valid) setInvitation(valid);
      }
      if (typeof data.visible === "number") {
        visible = Math.min(1, Math.max(0.2, data.visible));
        // Leaves room to scroll the last part clear of whatever covers the frame.
        const covered = Math.round((1 - visible) * window.innerHeight);
        root.style.setProperty("--editor-covered", covered + "px");
        // For designs that keep a full-screen part clear of the cover (see their styles).
        root.toggleAttribute("data-editor-covered", covered > 0);
      }
      if (data.section && editorSections.includes(data.section)) show(data.section, data.target);
    }

    if (guided) {
      root.dataset.guidedPreview = guided;
      window.addEventListener("resize", resize);
      document.fonts.addEventListener("loadingdone", centerNames);
    }
    window.addEventListener("message", message);
    window.addEventListener("wheel", hostInput, { passive: true });
    window.addEventListener("touchmove", hostInput, { passive: true });
    window.addEventListener("keydown", hostInput);
    window.addEventListener("pointerdown", hostInput);
    // Capture: some designs scroll an inner element or a dialog, and those events don't bubble.
    document.addEventListener("scroll", queueReport, true);
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    toParent({ source: "apnaite-preview", type: "ready" });

    return () => {
      delete root.dataset.editorPreview;
      delete root.dataset.guidedPreview;
      root.style.removeProperty("--editor-covered");
      root.removeAttribute("data-editor-covered");
      window.clearTimeout(retry);
      pendingTarget.current = undefined;
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", resize);
      document.fonts.removeEventListener("loadingdone", centerNames);
      window.removeEventListener("message", message);
      window.removeEventListener("wheel", hostInput);
      window.removeEventListener("touchmove", hostInput);
      window.removeEventListener("keydown", hostInput);
      window.removeEventListener("pointerdown", hostInput);
      document.removeEventListener("scroll", queueReport, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
    };
  }, [active, validate]);

  return { active, invitation };
}

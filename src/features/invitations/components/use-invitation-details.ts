import { useEffect, useState, useSyncExternalStore } from "react";

import { validateBloomInvitation, type BloomInvitation } from "../bloom/content";
import { useEditorPreviewDetails } from "./editor-preview";
import {
  decodeInvitationDetails,
  readInvitationFragment,
  type InvitationValidator,
} from "../share-link";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function readFragment() {
  return readInvitationFragment(window.location.hash);
}

function getServerFragment() {
  // A URL fragment is visible only in the browser. Do not show sample names while it loads.
  return undefined;
}

/**
 * The invitation a guest page shows: `saved` when the page loaded it from the API
 * (/i/<link token>), else details packed into an old #details= link, else the sample.
 * Inside the editor's preview frame it is what the host has typed so far.
 */
export function useInvitationDetails(sample: BloomInvitation, saved?: BloomInvitation) {
  return useSharedInvitationDetails(sample, validateBloomInvitation, saved);
}

export function useSharedInvitationDetails<T>(
  sample: T,
  validate: InvitationValidator<T>,
  saved?: T,
) {
  const payload = useSyncExternalStore(subscribe, readFragment, getServerFragment);
  const preview = useEditorPreviewDetails(validate);
  const [decoded, setDecoded] = useState<{
    payload: string;
    result: Awaited<ReturnType<typeof decodeInvitationDetails<T>>>;
  }>();

  useEffect(() => {
    if (payload == null || saved) return;
    let active = true;
    void decodeInvitationDetails(payload, validate).then((result) => {
      if (active) setDecoded({ payload, result });
    });
    return () => {
      active = false;
    };
  }, [payload, validate, saved]);

  if (saved) {
    return {
      payload: "saved",
      pending: false,
      unsupported: false,
      invitation: saved,
      isSample: false,
    };
  }

  if (preview.active) {
    // One payload for the whole session: designs remount on a new payload, and typing must not
    // replay the opening. The sample shows until the editor's first message arrives.
    return {
      payload: "preview",
      pending: false,
      unsupported: false,
      invitation: preview.invitation ?? sample,
      isSample: false,
    };
  }

  const result = decoded && decoded.payload === payload ? decoded.result : null;
  const isSample = payload === null;
  return {
    payload,
    pending: !isSample && !result,
    unsupported: result?.status === "unsupported",
    invitation: isSample ? sample : result?.status === "ready" ? result.invitation : null,
    isSample,
  };
}

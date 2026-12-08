import { useEffect, useState, useSyncExternalStore } from "react";

import type { BloomInvitation } from "../bloom/content";
import { decodeInvitationDetails, readInvitationFragment } from "../share-link";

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

export function useInvitationDetails(sample: BloomInvitation) {
  const payload = useSyncExternalStore(subscribe, readFragment, getServerFragment);
  const [decoded, setDecoded] = useState<{
    payload: string;
    result: Awaited<ReturnType<typeof decodeInvitationDetails>>;
  }>();

  useEffect(() => {
    if (payload == null) return;
    let active = true;
    void decodeInvitationDetails(payload).then((result) => {
      if (active) setDecoded({ payload, result });
    });
    return () => {
      active = false;
    };
  }, [payload]);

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

"use client";

import { catalogueSources, type CatalogueSource } from "@/config/routes";
import type { Item, Format } from "@/features/invitations/collection/content";

import {
  campaignKeys,
  clearCampaign,
  confirmCampaign,
  marketingFields,
  readCampaign,
  type Attribution,
} from "./campaign";

const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;

type Action =
  | "Viewed Home Page"
  | "Viewed Catalogue"
  | "Opened Reel"
  | "Clicked Format Tab"
  | "Liked Template"
  | "Shortlisted Template"
  | "Clicked Template Share"
  | "Opened Template"
  | "Clicked Use"
  | "Previewed Invitation"
  | "Created Invitation"
  | "Copied Guest Link"
  | "Started WhatsApp Share"
  | "Started Video Export"
  | "Exported Video"
  | "Failed Video Export"
  | "Clicked Video Download"
  | "Shared Video";

type Source =
  | CatalogueSource
  | "direct"
  | "external"
  | "internal"
  | "instagram"
  | "campaign"
  | "catalogue"
  | "catalogue_header"
  | "catalogue_featured"
  | "catalogue_grid"
  | "catalogue_search"
  | "catalogue_shortlist"
  | "reel"
  | "editor"
  | "video_editor"
  | "publish"
  | "guest_list";

type Template = {
  template_id: string;
  template_slug: string;
  template_name: string;
  template_type: Item["kind"];
};

export type TemplateAction = Template & {
  source: Source;
  reel_source?: Source;
  entry_template_id?: string;
  entry_template_name?: string;
  entry_template_slug?: string;
  reel_position?: number;
};

type Properties = Partial<TemplateAction> & {
  source: Source;
  format?: Format;
  via?: "button" | "double_tap" | "native" | "copy";
  has_preview?: boolean;
};

export function templateAction(item: Item, source: Source): TemplateAction {
  return {
    source,
    template_id: item.templateId,
    template_slug: item.design.id,
    template_name: item.title,
    template_type: item.kind,
  };
}

export function landingSource(catalogue = false): Source {
  const params = new URLSearchParams(window.location.search);
  if (catalogue) {
    const from = catalogueSources.find((value) => value === params.get("from"));
    if (from) return from;
  }
  if (Object.keys(marketingFields(window.location.search)).length) return "campaign";
  if (!document.referrer) return "direct";
  try {
    const referring = new URL(document.referrer);
    if (referring.origin === window.location.origin) return "internal";
    if (referring.hostname === "instagram.com" || referring.hostname.endsWith(".instagram.com"))
      return "instagram";
  } catch {
    return "direct";
  }
  return "external";
}

async function initialize(key: string) {
  const amplitude = await import("@amplitude/unified");
  // Unified also starts Experiments. We don't run experiments, and its queue polls
  // blocked localStorage unless the installed Experiment SDK's persistence gate is off.
  const experiment = {
    automaticExposureTracking: false,
    internalPersistenceAllowed: () => false,
  };
  // Guest links, edit tokens and invitation text must stay out of analytics.
  await amplitude.initAll(key, {
    serverZone: "US",
    analytics: {
      autocapture: false,
      remoteConfig: { fetchRemoteConfig: false },
      trackingOptions: { ipAddress: false },
    },
    sessionReplay: { sampleRate: 0 },
    engagement: { skip: true },
    experiment,
  });
  return amplitude;
}

type Client = Awaited<ReturnType<typeof initialize>>;
let synced: Attribution | null = null;

// Queue Identify before the product event. Reapply to a newly verified account.
function syncCampaign(amplitude: Client, attribution: Attribution | null, accountChanged = false) {
  if (!attribution) return;
  const device = amplitude.getDeviceId();
  if (
    !accountChanged &&
    (synced === attribution || (device && attribution.syncedDevice === device))
  )
    return;
  const update = new amplitude.Identify();
  for (const [key, value] of Object.entries(attribution.first))
    update.setOnce("initial_" + key, value);
  for (const key of campaignKeys) {
    const value = attribution.latest[key];
    if (value) update.set(key, value);
    else update.unset(key);
  }
  synced = attribution;
  const retry = () => {
    if (synced === attribution) synced = null;
  };
  void amplitude.identify(update).promise.then((result) => {
    if (result.code !== 200) retry();
    else if (device) confirmCampaign(attribution, device);
  }, retry);
}

export function captureCampaign() {
  if (!apiKey || typeof window === "undefined" || window.self !== window.top) return;
  const attribution = readCampaign();
  if (attribution) run((amplitude) => syncCampaign(amplitude, attribution));
}

let initialized: ReturnType<typeof initialize> | undefined;
let warned = false;
function run(action: (client: Client) => void) {
  if (typeof window === "undefined" || window.self !== window.top) return;
  if (!apiKey) {
    if (!warned) console.warn("Amplitude API key missing — analytics disabled");
    warned = true;
    return;
  }
  initialized ??= initialize(apiKey);
  void initialized.then(action).catch(() => {
    /* Tracking cannot block app actions. */
  });
}

type TemplateEvent =
  | "Clicked Use"
  | "Opened Template"
  | "Opened Reel"
  | "Liked Template"
  | "Shortlisted Template"
  | "Clicked Template Share";

export function track(event: TemplateEvent, properties: Properties & TemplateAction): void;
export function track(event: Exclude<Action, TemplateEvent>, properties: Properties): void;
export function track(event: Action, properties: Properties) {
  if (typeof window === "undefined" || window.self !== window.top) return;
  const attribution = apiKey ? readCampaign() : null;
  run((amplitude) => {
    syncCampaign(amplitude, attribution);
    const version = event === "Viewed Home Page" ? { prompt_version: "BA400.4" } : {};
    void amplitude
      .track(event, { ...attribution?.latest, ...version, ...properties })
      .promise.catch(() => undefined);
  });
}

// Anonymous saves stay on the device identity until a verified account signs in.
export function identifyAccount(id: string | null) {
  run((amplitude) => {
    const previous = amplitude.getUserId();
    if (previous && previous !== id) {
      amplitude.reset();
      clearCampaign();
      synced = null;
    }
    if (id && previous !== id) {
      amplitude.setUserId(id);
      synced = null;
      syncCampaign(amplitude, readCampaign(), true);
    }
  });
}

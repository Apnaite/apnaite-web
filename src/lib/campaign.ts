// Only public marketing fields. Never copy a whole URL, search string or fragment to storage.
const labels = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_source_platform",
  "utm_creative_format",
  "utm_marketing_tactic",
  "utm_adset",
  "utm_adset_name",
  "utm_ad_name",
  "utm_adgroup",
  "utm_creative",
  "utm_platform",
  "utm_channel",
  "utm_device",
  "utm_matchtype",
  "utm_ad",
  "utm_placement",
  "utm_keyword",
  "utm_network",
  "campaign_name",
  "adset_name",
  "ad_name",
  "placement",
  "network",
  "matchtype",
  "keyword",
  "device",
] as const;

const identifiers = [
  "utm_id",
  "utm_campaign_id",
  "utm_source_id",
  "utm_adid",
  "utm_adsetid",
  "utm_campaignid",
  "utm_adgroup_id",
  "utm_adset_id",
  "utm_ad_id",
  "utm_creative_id",
  "campaign_id",
  "campaignid",
  "adset_id",
  "adgroup_id",
  "adgroupid",
  "ad_id",
  "adid",
  "creative",
  "gclid",
  "gbraid",
  "wbraid",
  "dclid",
  "gad_source",
  "gad_campaignid",
  "fbclid",
  "igshid",
  "igsh",
  "msclkid",
  "ttclid",
  "twclid",
  "li_fat_id",
  "srsltid",
  "epik",
  "sccid",
] as const;

export const campaignKeys = new Set<string>([...labels, ...identifiers]);
type Campaign = Record<string, string>;
export type Attribution = { first: Campaign; latest: Campaign; syncedDevice?: string };

const storageKey = "apnaite:campaign:v1";
let current: Attribution | null | undefined;
let observed: string | undefined;

function clean(input: unknown): Campaign {
  const result: Campaign = {};
  if (!input || typeof input !== "object") return result;
  const fields = input as Record<string, unknown>;
  for (const key of campaignKeys) {
    const raw = fields[key];
    if (typeof raw !== "string") continue;
    const value = raw.trim();
    // Ad IDs are often long numbers. Free-text labels should never contain contact details.
    const identifier = identifiers.some((field) => field === key);
    if (
      identifier
        ? /^[a-zA-Z0-9._~-]{1,512}$/.test(value)
        : /^[\p{L}\p{M}\p{N} _.,:+&()|~-]{1,160}$/u.test(value) &&
          !/(?:\d[ ().+-]*){10}/.test(value)
    ) {
      result[key] = value;
    }
  }
  return result;
}

export function marketingFields(search: string) {
  const params = new URLSearchParams(search);
  const fields: Campaign = {};
  for (const [name, value] of params) {
    const key = name.toLowerCase();
    if (campaignKeys.has(key) && value.trim()) fields[key] = value;
  }
  return clean(fields);
}

function storedCampaign(): Attribution | null {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    const first = clean(stored?.first);
    const latest = clean(stored?.latest);
    if (Object.keys(first).length && Object.keys(latest).length)
      return {
        first,
        latest,
        syncedDevice: typeof stored.syncedDevice === "string" ? stored.syncedDevice : undefined,
      };
  } catch {
    // Storage can be blocked or contain invalid JSON.
  }
  return null;
}

export function readCampaign(): Attribution | null {
  const incoming = marketingFields(location.search);
  if (
    observed === undefined &&
    !Object.keys(incoming).length &&
    /^https?:\/\/([\w-]+\.)*instagram\.com\//i.test(document.referrer)
  ) {
    incoming.utm_source = "instagram";
  }
  if (current === undefined) current = storedCampaign();
  const signature = JSON.stringify(incoming);
  if (observed === signature) return current;
  observed = signature;
  if (!Object.keys(incoming).length || signature === JSON.stringify(current?.latest))
    return current;

  current = { first: current?.first ?? incoming, latest: incoming };
  try {
    localStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // The in-memory copy still follows client-side navigation.
  }
  return current;
}

// Never let a delayed response overwrite a newer campaign or restore one after logout.
export function confirmCampaign(attribution: Attribution, device: string) {
  if (current !== attribution) return;
  try {
    const saved = storedCampaign();
    if (!saved || JSON.stringify(saved) !== JSON.stringify(current)) return;
    current.syncedDevice = device;
    localStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // The in-memory SDK guard still deduplicates this page.
  }
}

export function refreshCampaign(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) current = storedCampaign();
}

export function clearCampaign() {
  current = null;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The in-memory attribution has already been cleared.
  }
}

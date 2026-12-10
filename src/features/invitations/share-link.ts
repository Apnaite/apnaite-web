const fragmentPrefix = "#details=";
const gzipPrefix = "g.";
// Six functions and the longest permitted text, including JSON escapes, fit in this budget.
const maxPayloadBytes = 30_000;
const maxEncodedLength = Math.ceil((maxPayloadBytes * 4) / 3);

export type InvitationValidator<T> = (value: unknown) => T | null;

type PayloadResult<T> = { status: "ready"; invitation: T } | { status: "invalid" | "unsupported" };

const invalid = { status: "invalid" } as const;

function encodeBytes(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function decodeBytes(payload: string) {
  if (payload.length > maxEncodedLength || !/^[A-Za-z0-9_-]+$/.test(payload)) {
    return null;
  }
  const binary = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function expand(bytes: Uint8Array<ArrayBuffer>) {
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const result = new Uint8Array(maxPayloadBytes);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return result.subarray(0, length);
      if (length + value.byteLength > maxPayloadBytes) return null;
      result.set(value, length);
      length += value.byteLength;
    }
  } finally {
    await reader.cancel();
  }
}

export function readInvitationFragment(hash: string) {
  return hash.startsWith(fragmentPrefix) ? hash.slice(fragmentPrefix.length) : null;
}

export async function decodeInvitationDetails<T>(
  payload: string,
  validate: InvitationValidator<T>,
): Promise<PayloadResult<T>> {
  const compressed = payload.startsWith(gzipPrefix);
  try {
    const bytes = decodeBytes(compressed ? payload.slice(gzipPrefix.length) : payload);
    if (!bytes) return invalid;

    if (compressed && typeof DecompressionStream !== "function") {
      return { status: "unsupported" };
    }
    const decoded = compressed ? await expand(bytes) : bytes;
    if (!decoded) return invalid;
    const envelope = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(decoded));
    const invitation = envelope?.v === 1 ? validate(envelope.invitation) : null;
    return invitation ? { status: "ready", invitation } : invalid;
  } catch {
    return invalid;
  }
}

export async function createInvitationUrl<T>(
  origin: string,
  guestPath: string,
  details: T,
  validate: InvitationValidator<T>,
) {
  const invitation = validate(details);
  if (!invitation) throw new Error("Invalid invitation details");

  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, invitation }));
  if (bytes.byteLength > maxPayloadBytes) throw new Error("Invitation details are too long");

  // Uncompressed data keeps the original URL format when browser compression is unavailable.
  let payload = encodeBytes(bytes);
  if (typeof CompressionStream === "function" && typeof DecompressionStream === "function") {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      const candidate = gzipPrefix + encodeBytes(compressed);
      if (candidate.length < payload.length) payload = candidate;
    } catch {
      // Sharing still works using the uncompressed payload.
    }
  }

  const url = new URL(guestPath, origin);
  if (url.origin !== new URL(origin).origin) throw new Error("Invalid invitation destination");
  url.hash = fragmentPrefix + payload;
  return url.href;
}

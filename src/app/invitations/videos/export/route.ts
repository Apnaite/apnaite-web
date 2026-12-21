import { createReadStream } from "node:fs";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { after } from "next/server";
import { ownAudioEnabled } from "@/config/features";
import { getCatalogue } from "@/features/templates/server";
import { films, filmTracks, validate } from "@/features/films/story";
import { render } from "@/features/films/render";

export const runtime = "nodejs";
export const maxDuration = 120;
let busy = false;
export async function POST(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  // Uploaded audio only arrives as multipart, so with the feature off it gets the 415 below.
  const multipart = ownAudioEnabled && type.startsWith("multipart/form-data");
  if (!multipart && !type.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const size = Number(request.headers.get("content-length"));
  if (!size || size > (multipart ? 3500000 : 8192)) return new Response(null, { status: 413 });
  const form = multipart ? await request.formData().catch(() => null) : null;
  const sound = form?.get("sound");
  let body;
  try {
    body = JSON.parse(String(multipart ? form?.get("details") : await request.text()));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (multipart && (!(sound instanceof File) || sound.size > 3392000 || sound.size === 0))
    return new Response(null, { status: 400 });
  const film = films.find((f) => f.slug === body?.slug);
  if (!film || validate(film, body.draft)) return new Response(null, { status: 400 });
  const templates = await getCatalogue();
  if (!templates) return new Response(null, { status: 503 });
  const template = templates.find(
    (row) => row.format === "VIDEO" && row.id === body.templateId && row.slug === film.slug,
  );
  if (!template) return new Response(null, { status: 404 });
  // Resolve the slug again against this film's current assignment. Never accept a file URL
  // from the client, even if the editor was opened before the catalogue changed.
  const track = filmTracks(film, template.audioTracks).find((t) => t.slug === body.draft.music);
  if (body.draft.music !== "silent" && !track) {
    return new Response(null, { status: 400 });
  }
  if (busy) return new Response(null, { status: 429 });
  busy = true;
  try {
    const dir = await mkdtemp(join(tmpdir(), "apnaite-film-"));
    // Keep the MP4 available until the response finishes or the viewer disconnects.
    after(() => rm(dir, { force: true, recursive: true }));
    const file = join(dir, film.slug + ".mp4");
    const audio = sound instanceof File ? join(dir, "audio.pcm") : undefined;
    if (audio && sound instanceof File)
      await writeFile(audio, new Uint8Array(await sound.arrayBuffer()));
    await render(
      film,
      body.draft,
      file,
      track,
      AbortSignal.any([request.signal, AbortSignal.timeout(110000)]),
      audio,
    );
    const stream = createReadStream(/* turbopackIgnore: true */ file, { signal: request.signal });
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, {
      headers: {
        "Content-Type": "video/mp4",
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'attachment; filename="' + film.slug + '.mp4"',
      },
    });
  } catch {
    return new Response(null, { status: 500 });
  } finally {
    busy = false;
  }
}

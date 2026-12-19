// Records a design's opening as the gallery's 10 s, 432x768 preview video and its poster, into
// public/videos/invitation-previews and public/images/invitation-previews.
// Needs: the site running on localhost:3000, ffmpeg, and Playwright's headless Chromium in
// ~/Library/Caches/ms-playwright (macOS; `npx playwright install chromium-headless-shell`).
// Usage, from apnaite-web: node scripts/invitation-art/record-preview.mjs <design id> [...ids]
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "next/dist/compiled/ws/index.js";
import sharp from "sharp";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ids = process.argv.slice(2);

const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
const shellDir = fs.readdirSync(cache).find((name) => name.startsWith("chromium_headless_shell"));
const chrome = path.join(cache, shellDir, "chrome-headless-shell-mac-arm64/chrome-headless-shell");

const FPS = 24;
const SECONDS = 10;
const WIDTH = 432;
const HEIGHT = 768;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "apnaite-preview-"));
  const browser = spawn(chrome, [
    "--remote-debugging-port=0",
    "--user-data-dir=" + profile,
    "--hide-scrollbars",
    "--no-first-run",
    "about:blank",
  ]);
  const endpoint = await new Promise((resolve, reject) => {
    let log = "";
    browser.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    browser.on("exit", () => reject(new Error("browser exited\n" + log)));
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve) => socket.once("open", resolve));
  let next = 0;
  const waiting = new Map();
  socket.on("message", (raw) => {
    const message = JSON.parse(raw);
    const pending = waiting.get(message.id);
    if (!pending) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
    else pending.resolve(message.result);
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++next;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  try {
    for (const id of ids) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" });
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
      const page = (method, params) => send(method, params, sessionId);
      const run = async (expression) => {
        const result = await page("Runtime.evaluate", {
          expression,
          awaitPromise: true,
          returnByValue: true,
        });
        if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
      };
      await page("Emulation.setDeviceMetricsOverride", {
        width: WIDTH,
        height: HEIGHT,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await page("Page.enable");
      await page("Page.navigate", { url: "http://localhost:3000/i/" + id });
      await sleep(3500);
      await run("document.fonts.ready.then(() => true)");
      await sleep(800);
      // The sample's own bar and the dev tools badge are not part of the invitation.
      await run(`(() => {
        const style = document.createElement("style");
        style.textContent = "main > header, nextjs-portal { display: none !important }";
        document.head.append(style);
        window.scrollTo(0, 0);
        window.dispatchEvent(new WheelEvent("wheel", { deltaY: 120, cancelable: true }));
        return true;
      })()`);
      await sleep(500);
      const frames = fs.mkdtempSync(path.join(os.tmpdir(), "apnaite-frames-"));
      const total = FPS * SECONDS;
      for (let frame = 0; frame < total; frame++) {
        const t = frame / FPS;
        // Every animation is moved to the same moment, so the film does not depend on timing.
        await run(`(() => {
          for (const animation of document.getAnimations()) {
            // Scroll-driven animations follow the page, not the clock.
            if (animation.timeline !== document.timeline) continue;
            animation.pause();
            animation.currentTime = ${Math.round(t * 1000)};
          }
          const from = 5.2, to = 9.5;
          const p = Math.min(1, Math.max(0, (${t} - from) / (to - from)));
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const end = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo(0, Math.round(eased * end));
          return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))));
        })()`);
        const shot = await page("Page.captureScreenshot", { format: "jpeg", quality: 95 });
        fs.writeFileSync(
          path.join(frames, String(frame).padStart(4, "0") + ".jpg"),
          Buffer.from(shot.data, "base64"),
        );
      }
      await send("Target.closeTarget", { targetId });
      const video = path.join(web, "public/videos/invitation-previews", id + ".mp4");
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-framerate",
        String(FPS),
        "-i",
        path.join(frames, "%04d.jpg"),
        "-vf",
        `scale=${WIDTH}:${HEIGHT}:flags=lanczos`,
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-crf",
        "24",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-an",
        video,
      ]);
      const poster = path.join(frames, String(Math.round(4.9 * FPS)).padStart(4, "0") + ".jpg");
      await sharp(poster)
        .resize(WIDTH, HEIGHT)
        .webp({ quality: 84 })
        .toFile(path.join(web, "public/images/invitation-previews", id + ".webp"));
      fs.rmSync(frames, { recursive: true, force: true });
      console.log("recorded", id, fs.statSync(video).size);
    }
  } finally {
    socket.close();
    browser.kill();
    fs.rmSync(profile, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exit(1);
});

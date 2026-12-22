import { collection } from "./src/features/films/motion/collection";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@napi-rs/canvas", "@ffmpeg-installer/ffmpeg"],
  // Keep gallery previews and superseded source clips out of the server renderer.
  outputFileTracingExcludes: {
    "/invitations/videos/export": [
      "./public/videos/**",
      ...Object.keys(collection).map((slug) => "./public/films/" + slug + ".mp4"),
      "./public/images/**",
      "./public/films/noor-bagh.mp4",
      "./public/films/jasmine-tide.mp4",
      "./public/films/siya-ram.mp4",
      "./public/films/siya-ram-mithila.mp4",
      "./public/films/siya-ram-mithila-[0-9]*.mp4",
      "./public/films/siya-ram-*.webp",
    ],
  },
  outputFileTracingIncludes: {
    "/invitations/videos/export": [
      // The installer resolves the native executable dynamically at runtime.
      `./node_modules/@ffmpeg-installer/${process.platform}-${process.arch}/*`,
      "./public/films/noor-bagh-*.webp",
      "./public/films/jasmine-tide-*.webp",
      "./public/films/artwork/*.webp",
      "./public/films/*.m4a",
      "./public/films/*.mp3",
      "./public/music/*.m4a",
      "./public/music/*.mp3",
      "./public/films/siya-ram-[0-9]*.mp4",
      "./public/films/siya-ram-mithila-master.mp4",
      "./public/fonts/rambagh-palace/*.woff2",
      "./public/fonts/sheesh-mahal/*.woff2",
    ],
  },
  async rewrites() {
    const origin = new URL(process.env.APNAITE_API_ORIGIN ?? "http://127.0.0.1:3001").origin;

    // Every /api request goes to the NestJS API. The browser only ever talks to the web
    // origin, so the backend's session cookie belongs to the site and needs no CORS.
    return [{ source: "/api/:path*", destination: `${origin}/api/:path*` }];
  },
};

export default nextConfig;

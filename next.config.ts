import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const origin = new URL(process.env.APNAITE_API_ORIGIN ?? "http://127.0.0.1:3001").origin;

    // Every /api request goes to the NestJS API. The browser only ever talks to the web
    // origin, so the backend's session cookie belongs to the site and needs no CORS.
    return [{ source: "/api/:path*", destination: `${origin}/api/:path*` }];
  },
};

export default nextConfig;

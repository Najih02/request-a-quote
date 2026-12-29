import { join } from "node:path";
import type { NextConfig } from "next";

// The browser talks to one origin; Next.js passes /api calls on to Express.
const api = (process.env.API_URL ?? "http://127.0.0.1:4000").replace(/\/+$/, "");
if (process.env.VERCEL && !/^https:\/\//.test(api)) {
  throw new Error("Set API_URL to the full address of the API, such as https://my-api.vercel.app");
}

const config: NextConfig = {
  transpilePackages: ["@quotes/shared"],
  turbopack: { root: join(__dirname, "../..") },
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default config;

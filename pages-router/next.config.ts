import path from "node:path";
import type { NextConfig } from "next";

const appDir = path.resolve(process.cwd());

const nextConfig: NextConfig = {
  // Keep tracing/turbopack rooted on this app, not the monorepo parent lockfile.
  outputFileTracingRoot: appDir,
  experimental: {
    externalDir: true,
  },
  turbopack: {
    root: appDir,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  reactStrictMode: true,
};

export default nextConfig;

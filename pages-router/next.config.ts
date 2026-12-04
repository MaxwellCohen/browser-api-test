import path from "node:path";
import type { NextConfig } from "next";

const appDir = path.resolve(process.cwd());
const repoRoot = path.resolve(appDir, "..");

const nextConfig: NextConfig = {
  // Repo root so Turbopack can resolve ../shared helpers used by Counter/Proof Lab.
  outputFileTracingRoot: repoRoot,
  experimental: {
    externalDir: true,
  },
  turbopack: {
    root: repoRoot,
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

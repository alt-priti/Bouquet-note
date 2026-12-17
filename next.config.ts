import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All imagery is bundled locally in /public — no remote fetches at all.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

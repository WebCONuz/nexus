import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep `next dev` from writing its own files to the project root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;

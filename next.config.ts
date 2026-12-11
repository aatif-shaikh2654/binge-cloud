import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Keep visited dynamic pages (e.g. detail pages) in the client router cache for 5 minutes,
    // so reopening the same page renders instantly instead of showing loading.tsx again.
    staleTimes: {
      dynamic: 300,
    },
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;

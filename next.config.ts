import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['confirmed-map-offering-facilities.trycloudflare.com'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;

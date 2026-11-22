import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      // Google profile pictures served via lh3.googleusercontent.com
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Supabase storage avatars (if ever stored there)
      { protocol: "https", hostname: "*.supabase.co" },
      // Wikimedia Commons images for Herb Library
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
};

export default nextConfig;

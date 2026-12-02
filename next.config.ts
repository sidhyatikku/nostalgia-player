import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site (GitHub Pages / any static host).
  output: "export",
  images: { unoptimized: true },
  // No Next.js dev-tools badge over the skins (compile/runtime errors still show).
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

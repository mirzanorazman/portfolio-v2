import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Playwright opens the site at 127.0.0.1; without this, a dev server started on
  // localhost refuses that origin its dev assets, and the page never hydrates.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;

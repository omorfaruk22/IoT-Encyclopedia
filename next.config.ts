import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Product photos may be hosted on Cloudinary or any licensed CDN configured by an admin.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["mongodb"],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;

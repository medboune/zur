import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  // Our images are pre-optimized assets; skip Next's image optimizer so the
  // site runs on Cloudflare Workers with zero extra configuration or cost.
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Server Actions only accept POSTs whose Origin is one of our own hosts
  // (Next.js CSRF protection). The old third-party preview origin
  // (*.space-z.ai) was removed on 2026-12-11: anyone can host pages there,
  // so it must not be trusted. On Cloudflare the origin matches the host
  // anyway, so the entries below are a belt-and-suspenders safety net.
  experimental: {
    serverActions: {
      // Listing photo uploads go through the saveEquipment action (8 MB cap
      // enforced in lib/media.ts; the extra headroom covers the other fields).
      bodySizeLimit: "10mb",
      allowedOrigins: [
        "zuronix.com",
        "www.zuronix.com",
        "staging.zuronix.com",
      ],
    },
  },
  // Canonical host: 301 www.zuronix.com → zuronix.com (path + query kept).
  // Runs inside the app, so no extra Cloudflare dashboard rule is needed.
  // Host-scoped: never fires on localhost, the preview, or staging.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.zuronix.com" }],
        destination: "https://zuronix.com/:path*",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;

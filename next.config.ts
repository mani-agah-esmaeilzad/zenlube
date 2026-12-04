import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // A stale numeric URL was reported by Search Console as a 404. Keep
      // the old link useful without touching any product or Torob endpoints.
      { source: "/5", destination: "/cars", permanent: true },
    ];
  },
  async headers() {
    const privatePages = ["/admin/:path*", "/account/:path*", "/cart/:path*", "/checkout/:path*", "/sign-in", "/sign-up", "/products/compare"].map(source => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
    const feeds = ["/api/:path*", "/torob_api/:path*"].map(source => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
    }));
    return [...privatePages, ...feeds];
  },
  images: {
    // Serve catalog originals even when the hosted image-transform quota is exhausted.
    unoptimized: true,
  },
};

export default nextConfig;

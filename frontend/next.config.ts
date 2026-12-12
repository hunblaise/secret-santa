import type { NextConfig } from "next";
import { siteUrl } from "./lib/site";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "secret-santa-six-chi\\.vercel\\.app" }],
      destination: `${siteUrl}/:path*`,
      permanent: true,
    }];
  },
};

export default nextConfig;

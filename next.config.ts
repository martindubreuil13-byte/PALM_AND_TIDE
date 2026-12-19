import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root so lockfiles elsewhere on the machine are ignored.
  turbopack: { root: path.resolve(".") },
  async headers() {
    return [{ source: "/images/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] }];
  },
};

export default nextConfig;

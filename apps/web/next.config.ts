import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @suvd/shared ships TypeScript source.
  transpilePackages: ["@suvd/shared"],
  turbopack: { root: path.join(import.meta.dirname, "../..") },
};

export default nextConfig;

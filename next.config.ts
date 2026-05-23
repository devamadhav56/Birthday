import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      // Deduplicate Three.js under Turbopack
      three: "./node_modules/three",
    },
  },
};

export default nextConfig;

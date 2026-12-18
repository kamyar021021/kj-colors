import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.157.134.182"],
  serverExternalPackages: ["onnxruntime-node"],
  outputFileTracingIncludes: {
    "/api/ai/**": [
      "./models/**/*",
      "./node_modules/onnxruntime-node/bin/**/*",
    ],
  },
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
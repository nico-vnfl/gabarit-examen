// config Next -> pas modifier à l'exam
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // pour Docker : crée un petit serveur autonome dans .next/standalone
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true, // active "use cache" / cacheTag / updateTag
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"], // tailwind
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

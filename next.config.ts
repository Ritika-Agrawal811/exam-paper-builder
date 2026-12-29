import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Saved papers carry their images, which soon pass the 1MB default.
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
  // Each class used to have one paper at this address.
  redirects: async () => [
    { source: "/class/:classId", destination: "/", permanent: false },
  ],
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

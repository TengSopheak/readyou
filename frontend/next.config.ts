import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    // The dev server trusts only localhost by default. The API also accepts 127.0.0.1.
    allowedDevOrigins: ["127.0.0.1"],
    experimental: {
        agentFeedback: true,
    },
    cacheComponents: true,
    partialPrefetching: true,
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

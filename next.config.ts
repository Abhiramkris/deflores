import type { NextConfig } from "next";

const isExport = process.env.NEXT_OUTPUT_MODE === "export";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" } : {}),
  trailingSlash: isExport,
  env: {
    NEXT_PUBLIC_OUTPUT_MODE: isExport ? "export" : "",
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  ...(isExport
    ? {
        experimental: {
          cpus: 2,
          staticGenerationMaxConcurrency: 2,
        },
        webpack: (config) => {
          config.module.rules.push({
            test: /[\\/]app[\\/]api[\\/]/,
            use: "ignore-loader",
          });
          return config;
        },
      }
    : {
        experimental: {
          cpus: 2,
          staticGenerationMaxConcurrency: 2,
          proxyClientMaxBodySize: "200mb",
        },
        async headers() {
          return [
            {
              source: "/api/admin/upload",
              headers: [
                { key: "Access-Control-Allow-Methods", value: "POST,OPTIONS" },
                { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
              ],
            },
            {
              source: "/api/admin/cms/upload",
              headers: [
                { key: "Access-Control-Allow-Methods", value: "POST,OPTIONS" },
                { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
              ],
            },
          ];
        },
        async redirects() {
          return [
            {
              source: "/collections",
              missing: [
                {
                  type: "query",
                  key: "slug",
                },
              ],
              destination: "/explore",
              permanent: false,
            },
          ];
        },
      }),
};

export default nextConfig;

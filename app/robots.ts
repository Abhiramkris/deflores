import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: ["/", "/llms.txt", "/ai.md"],
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: "https://deflorescouture.com/sitemap.xml",
    host: "https://deflorescouture.com",
  };
}

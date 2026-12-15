import type { MetadataRoute } from "next";
import blogsData from "./data/blogs.json";
import categoriesData from "./data/categories.json";
import productsData from "./data/products.json";
import { sql } from "./lib/db";

export const dynamic = "force-static";

const BASE_URL = "https://deflorescouture.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/explore/`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/collections/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/founder/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/gallery/`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/blog/`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/kids-wear/`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/contact/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/privacy/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/shipping/`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${BASE_URL}/returns/`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  const categoryKeys = new Set<string>([
    "all",
    "new-arrivals",
    ...(Array.isArray(categoriesData) ? categoriesData.map((c) => String(c.key)) : []),
  ]);

  const productIds = new Set<string>(
    Array.isArray(productsData) ? productsData.map((p) => String(p.id)) : []
  );

  try {
    const [dbCats, dbProds] = await Promise.all([
      sql`SELECT key FROM categories`,
      sql`SELECT id FROM products WHERE deleted_at IS NULL`,
    ]);
    for (const c of dbCats) {
      if (c.key) categoryKeys.add(String(c.key));
    }
    for (const p of dbProds) {
      if (p.id) productIds.add(String(p.id));
    }
  } catch {
  }

  const collectionRoutes: MetadataRoute.Sitemap = Array.from(categoryKeys).map((key) => ({
    url: `${BASE_URL}/collections/${encodeURIComponent(key)}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = (Array.isArray(blogsData) ? blogsData : []).map(
    (post) => ({
      url: `${BASE_URL}/blog/${encodeURIComponent(post.slug)}/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  const productRoutes: MetadataRoute.Sitemap = Array.from(productIds).map((id) => ({
    url: `${BASE_URL}/product/${encodeURIComponent(id)}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...collectionRoutes, ...blogRoutes, ...productRoutes];
}

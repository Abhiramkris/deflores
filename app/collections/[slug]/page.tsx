import { Metadata } from "next";
import { getCategoryByKey, getCategories, Category } from "../../../lib/categories";
import { sql } from "../../lib/db";
import { productMatchesCategory } from "../../../lib/api";
import CollectionClient, { CollectionProduct } from "./CollectionClient";

async function getCollectionProducts(slug: string, cat: Category | null): Promise<CollectionProduct[]> {
  if (process.env.NEXT_OUTPUT_MODE === "export") {
    return [];
  }
  try {
    const dbRows = await sql`
      SELECT p.id, p.title, p.price, p.category, p.subcategory, p.badge, p.gender, p.occasion, p.fabric, p.craft, p.description,
             COALESCE(
               (SELECT json_agg(pi.image_url ORDER BY pi.id ASC) FROM product_images pi WHERE pi.product_id = p.id AND (pi.image_type = 'showcase' OR pi.image_type IS NULL)),
               '[]'::json
             ) as images
      FROM products p
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC
    `;

    const activeList = dbRows || [];

    const isAll = slug.toLowerCase() === "all";

    const matched = isAll
      ? activeList
      : activeList.filter((item: any) =>
          productMatchesCategory(item.category, item.subcategory, cat?.key || slug, cat?.title || slug)
        );

    return matched.map((item: any) => {
      const rawImgs = Array.isArray(item.images) ? item.images : [];
      const primary = rawImgs[0] || "/crop_green.png";
      return {
        id: String(item.id),
        title: item.title,
        price: item.price || "Haute Couture",
        category: item.category || cat?.title || "Bespoke",
        subcategory: item.subcategory || "",
        badge: item.badge || item.category || "Bespoke",
        gender: item.gender || "Women",
        fabric: item.fabric || "",
        craft: item.craft || "",
        description: item.description || "",
        image: primary,
      };
    });
  } catch (err) {
    console.error("Error fetching collection products:", err);
    return [];
  }
}

export async function generateStaticParams() {
  try {
    const cats = await getCategories();
    const slugs = new Set(["all", "gown", "lehenga", "saree", "party-wears", "mens-wear", "new-arrivals"]);
    for (const c of cats) {
      if (c.key) slugs.add(c.key);
    }
    return Array.from(slugs).map((slug) => ({ slug }));
  } catch {
    return [
      { slug: "all" },
      { slug: "gown" },
      { slug: "lehenga" },
      { slug: "saree" },
      { slug: "party-wears" },
      { slug: "mens-wear" },
      { slug: "new-arrivals" },
    ];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryByKey(slug);
  const title = cat ? `${cat.title} Collection | De Flores Haute Couture` : "Collection | De Flores";
  const desc = cat?.description || `Explore luxury bespoke ${slug.replace(/-/g, " ")} at De Flores Cochin atelier.`;

  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      images: cat?.image ? [{ url: cat.image }] : [],
    },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allCategories = await getCategories();
  const cat = allCategories.find((c) => c.key.toLowerCase() === slug.toLowerCase()) || null;

  const products = await getCollectionProducts(slug, cat);

  return (
    <CollectionClient
      slug={slug}
      cat={cat}
      allCategories={allCategories}
      initialProducts={products}
    />
  );
}

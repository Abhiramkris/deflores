import { sql } from "../../lib/db";
import ProductClient, { ProductDetail } from "./ProductClient";

export async function generateStaticParams() {
  try {
    const active = await sql`SELECT id FROM products WHERE deleted_at IS NULL`;
    if (active && active.length > 0) {
      return active.map((p) => ({ id: String(p.id) }));
    }
  } catch {}
  return [{ id: "gown_white" }];
}

async function getProduct(id: string): Promise<ProductDetail | null> {
  try {
    const rows = await sql`
      SELECT p.id, p.title, p.price, p.category, p.subcategory, p.badge, p.gender, p.occasion, p.fabric, p.craft,
             p.is_patron as is_patron, p.patron_quote as patron_quote, p.patron_author as patron_author,
             p.description, p.colors, p.sizes, p.rating, p.review_count
      FROM products p
      WHERE p.deleted_at IS NULL AND p.id = ${id}
    `;

    if (!rows || rows.length === 0) return null;
    const p = rows[0] as any;

    const imgRows = await sql`
      SELECT image_url
      FROM product_images
      WHERE product_id = ${id}
      ORDER BY id ASC
    `;

    const images = imgRows && imgRows.length > 0
      ? imgRows.map((r: any) => r.image_url || r.imageUrl)
      : ["/crop_green.png"];

    const parsedColors = Array.isArray(p.colors)
      ? p.colors
      : typeof p.colors === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(p.colors);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return p.colors.split(",").map((s: string) => ({ name: s.trim(), hex: "#ffffff" })).filter((c: any) => c.name);
          }
        })()
      : [];

    const parsedSizes = Array.isArray(p.sizes)
      ? p.sizes
      : typeof p.sizes === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(p.sizes);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return p.sizes.split(",").map((s: string) => s.trim()).filter(Boolean);
          }
        })()
      : [];

    return {
      id: String(p.id),
      title: p.title || "Haute Couture Gown",
      price: p.price || "Haute Couture",
      category: p.category || "Gown",
      subcategory: p.subcategory || "",
      badge: p.badge || p.category || "Bespoke",
      gender: p.gender || "Women",
      fabric: p.fabric || "",
      craft: p.craft || "",
      isPatron: Boolean(p.is_patron),
      patronQuote: p.patron_quote || "",
      patronAuthor: p.patron_author || "",
      description: p.description || "",
      colors: parsedColors.length > 0 ? parsedColors : [{ name: "Ivory", hex: "#fdfaf2" }],
      sizes: parsedSizes.length > 0 ? parsedSizes : ["XS", "S", "M", "L", "XL", "Custom"],
      rating: parseFloat(p.rating || "5.0"),
      reviewCount: parseInt(p.review_count || "1", 10),
      images,
      shipping: {
        discount: "Complimentary Delivery",
        package: "Atelier Silk Protective Packaging",
        deliveryTime: "5-7 Working Days",
        estimationArrive: "Made to Measure & Dispatched",
      },
      reviews: [],
    };
  } catch (err) {
    console.warn("Error fetching product at build time:", err);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  const title = product ? `${product.title} | De Flores Haute Couture` : "Creation | De Flores";
  const desc = product?.description || "Bespoke couture creation from the De Flores Cochin atelier.";
  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      images: product && product.images[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  return <ProductClient id={id} initialProduct={product} />;
}

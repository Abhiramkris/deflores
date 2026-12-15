import { NextResponse } from "next/server";
import { getHomepageData, saveSectionData } from "../../../lib/cms";
import { sql } from "../../lib/db";
import { getAuthenticatedAdmin } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export interface PatronCardItem {
  id: string;
  quote: string;
  author: string;
  title?: string;
  image?: string;
  productId?: string;
}

export async function GET() {
  try {
    const data = await getHomepageData();
    const patrons = (data.patrons as Record<string, unknown>) || {};
    const eyebrow = typeof patrons.eyebrow === "string" ? patrons.eyebrow : "IN THEIR WORDS";
    const title = typeof patrons.title === "string" ? patrons.title : "What our patrons say.";
    const isVisible = patrons.is_visible !== false;

    if (Array.isArray(patrons.cards) && patrons.cards.length > 0) {
      return NextResponse.json({
        success: true,
        is_visible: isVisible,
        eyebrow,
        title,
        items: patrons.cards,
      });
    }

    const rawProducts = await sql`
      SELECT p.id, p.title, p.patron_quote as "patronQuote", p.patron_author as "patronAuthor",
             (
               SELECT image_url
               FROM product_images
               WHERE product_id = p.id AND (image_type = 'showcase' OR image_type IS NULL)
               ORDER BY id ASC
               LIMIT 1
             ) as "imageUrl"
      FROM products p
      WHERE p.deleted_at IS NULL AND p.is_patron = true
      ORDER BY p.created_at DESC
    `;

    const items: PatronCardItem[] = (rawProducts || []).map((p) => ({
      id: String(p.id),
      productId: String(p.id),
      title: String(p.title || ""),
      quote: String(p.patronQuote || "“The silhouette and craftsmanship fit like a second skin.”"),
      author: String(p.patronAuthor || "Patron of De Flores"),
      image: p.imageUrl ? String(p.imageUrl) : undefined,
    }));

    return NextResponse.json({
      success: true,
      is_visible: isVisible,
      eyebrow,
      title,
      items,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load testimonials";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const eyebrow = typeof body.eyebrow === "string" ? body.eyebrow.trim() : "IN THEIR WORDS";
    const title = typeof body.title === "string" ? body.title.trim() : "What our patrons say.";
    const isVisible = body.is_visible !== false;
    const actorEmail = typeof body.actorEmail === "string" && body.actorEmail ? body.actorEmail : "admin@deflores.com";
    const rawCards = Array.isArray(body.items) ? body.items : [];

    const cards: PatronCardItem[] = rawCards
      .filter((item: Record<string, unknown>) => item && (item.quote || item.author))
      .map((item: Record<string, unknown>, idx: number) => ({
        id: String(item.id || `patron-${Date.now()}-${idx}`),
        quote: String(item.quote || "").trim(),
        author: String(item.author || "Patron of De Flores").trim(),
        title: item.title ? String(item.title).trim() : "",
        image: item.image ? String(item.image).trim() : "",
        productId: item.productId ? String(item.productId).trim() : "",
      }));

    const content = {
      is_visible: isVisible,
      eyebrow,
      title,
      cards,
    };

    const result = await saveSectionData("patrons", content, "published", actorEmail);
    return NextResponse.json({ ...result, content });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to save testimonials";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { sql } from "../../../lib/db";
import { getAuthenticatedAdmin, sendResendEmail } from "../../../../lib/auth";

export async function GET() {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const logs = await sql`
      SELECT id, actor_email as actorEmail, action_type as actionType, description, metadata, created_at as createdAt
      FROM action_logs
      ORDER BY created_at DESC
      LIMIT 100
    `;

    const userActivities = await sql`
      SELECT id, session_id as sessionId, device_id as deviceId, action_type as actionType, page_url as pageUrl, scroll_percentage as scrollPercentage, target_element as targetElement, browser_meta as browserMeta, product_id as productId, email, created_at as createdAt
      FROM user_activity_logs
      ORDER BY created_at DESC
      LIMIT 100
    `;

    const userDevices = await sql`
      SELECT id, email, device_id as deviceId, created_at as createdAt
      FROM user_devices
      ORDER BY created_at DESC
      LIMIT 100
    `;

    const subscribers = await sql`
      SELECT id, email, created_at as createdAt
      FROM newsletter_subscribers
      ORDER BY created_at DESC
    `;

    const productsRaw = await sql`
      SELECT id, title, price, category, subcategory, badge, gender, occasion, fabric, craft,
             is_patron as isPatron, patron_quote as patronQuote, patron_author as patronAuthor,
             description, details, colors, sizes, rating,
             review_count as reviewCount, review_author as reviewAuthor, review_quote as reviewQuote, review_rating as reviewRating,
             created_at as createdAt
      FROM products
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const productImages = await sql`
      SELECT product_id as "productId", image_url as "imageUrl", image_type as "imageType"
      FROM product_images
      ORDER BY id ASC
    `;

    const products = productsRaw.map((p) => {
      const showcaseImgs = productImages
        .filter((img: any) => (img.productId === p.id || img.productid === p.id) && ((img.imageType || img.imagetype) === "showcase" || (!img.imageType && !img.imagetype)))
        .map((img: any) => img.imageUrl || img.imageurl || img.image_url)
        .filter(Boolean);
      const lookbookImgs = productImages
        .filter((img: any) => (img.productId === p.id || img.productid === p.id) && (img.imageType || img.imagetype) === "lookbook")
        .map((img: any) => img.imageUrl || img.imageurl || img.image_url)
        .filter(Boolean);

      const parsedOccasion = Array.isArray(p.occasion)
        ? p.occasion
        : typeof p.occasion === "string"
        ? (() => {
            try {
              const parsed = JSON.parse(p.occasion);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          })()
        : [];

      return {
        ...p,
        price: p.price || "Haute Couture",
        category: p.category || "Bespoke",
        subcategory: p.subcategory || "",
        badge: p.badge || p.category || "Bespoke",
        gender: p.gender || "Women",
        occasion: parsedOccasion,
        fabric: p.fabric || "",
        craft: p.craft || "",
        isPatron: Boolean(p.isPatron),
        patronQuote: p.patronQuote || "",
        patronAuthor: p.patronAuthor || "",
        colors: p.colors || [],
        sizes: p.sizes || [],
        details: p.details || {},
        images: showcaseImgs,
        lookbookImages: lookbookImgs,
      };
    });

    const logCount = await sql`SELECT COUNT(*)::int as count FROM action_logs`;
    const subscriberCount = await sql`SELECT COUNT(*)::int as count FROM newsletter_subscribers`;
    const productCount = await sql`SELECT COUNT(*)::int as count FROM products WHERE deleted_at IS NULL`;
    const galleryCount = await sql`SELECT COUNT(*)::int as count FROM gallery_images`;

    const reviews = await sql`
      SELECT id, product_id as productId, author, rating, quote, created_at as createdAt
      FROM product_reviews
      ORDER BY created_at DESC
    `;

    const uniqueDevices = await sql`SELECT COUNT(DISTINCT device_id)::int as count FROM user_activity_logs`;
    const uniqueSessions = await sql`SELECT COUNT(DISTINCT session_id)::int as count FROM user_activity_logs`;
    const totalActivities = await sql`SELECT COUNT(*)::int as count FROM user_activity_logs`;

    const igSyncMeta = await sql`SELECT handle, last_synced_at as lastSyncedAt FROM instagram_sync_meta WHERE id = 1`;
    const igPostCount = await sql`SELECT COUNT(*)::int as count FROM instagram_posts`;

    return NextResponse.json({
      success: true,
      logs,
      userActivities,
      userDevices,
      subscribers,
      products,
      reviews,
      stats: {
        totalLogs: logCount[0]?.count || 0,
        totalSubscribers: subscriberCount[0]?.count || 0,
        totalProducts: productCount[0]?.count || 0,
        totalGalleryImages: galleryCount[0]?.count || 0,
        uniqueDevices: uniqueDevices[0]?.count || 0,
        uniqueSessions: uniqueSessions[0]?.count || 0,
        totalActivities: totalActivities[0]?.count || 0,
        instagramHandle: igSyncMeta[0]?.handle || "deflores.india",
        instagramLastSynced: igSyncMeta[0]?.lastSyncedAt || null,
        totalInstagramPosts: igPostCount[0]?.count || 0,
      }
    });
  } catch (error: any) {
    console.error("Dashboard Data Fetch Error:", error);
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { action, email, subject, html, actorEmail } = body;
    const cleanActor = actorEmail || "admin@deflores.com";

    if (action === "add_subscriber") {
      if (!email) {
        return NextResponse.json({ error: "Subscriber email is required" }, { status: 400 });
      }
      const cleanEmail = email.trim().toLowerCase();

      await sql`
        INSERT INTO newsletter_subscribers (email)
        VALUES (${cleanEmail})
        ON CONFLICT (email) DO NOTHING
      `;

      await sql`
        INSERT INTO action_logs (actor_email, action_type, description)
        VALUES (${cleanActor}, 'MANUAL_SUBSCRIBER_ADDED', ${`Manually subscribed email address: ${cleanEmail}`})
      `;

      return NextResponse.json({ success: true, message: "Subscriber added successfully" });
    }

    if (action === "send_campaign") {
      if (!subject || !html) {
        return NextResponse.json({ error: "Subject and HTML body are required" }, { status: 400 });
      }

      const subscribers = await sql`
        SELECT email FROM newsletter_subscribers
      `;

      if (subscribers.length === 0) {
        return NextResponse.json({ error: "No subscribers found to send emails to" }, { status: 400 });
      }

      const emailsList = subscribers.map((s) => s.email);

      if (process.env.RESEND_API_KEY) {
        for (const recipient of emailsList) {
          await sendResendEmail({
            to: String(recipient),
            subject: String(subject),
            html: String(html),
          });
        }
      } else {
        return NextResponse.json({ error: "RESEND_API_KEY is not configured" }, { status: 500 });
      }

      await sql`
        INSERT INTO action_logs (actor_email, action_type, description, metadata)
        VALUES (${cleanActor}, 'EMAIL_CAMPAIGN_SENT', ${`Sent campaign: "${subject}" to ${emailsList.length} subscribers`}, ${JSON.stringify({ recipientsCount: emailsList.length, subject })})
      `;

      return NextResponse.json({ success: true, message: `Campaign sent successfully to ${emailsList.length} subscribers.` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Dashboard Post Actions Error:", error);
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}

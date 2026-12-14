"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiUrl, productHref } from "../lib/api";

export interface PatronItem {
  id?: string;
  quote: string;
  author: string;
  image?: string;
  title?: string;
  productId?: string;
}

interface TestimonialsProps {
  eyebrow?: string;
  title?: string;
  items?: PatronItem[];
}

interface ApiPatronProduct {
  id: string | number;
  title?: string;
  isPatron?: boolean;
  patronQuote?: string;
  patronAuthor?: string;
  thumbnail?: string;
  images?: string[];
  imageUrl?: string;
}

const DEFAULT_TESTIMONIALS: PatronItem[] = [
  { id: "g-1", author: "Meera R. Singhania", title: "Bridal Reception Gown", quote: "The bespoke embroidery and silhouette draped like pure poetry for my evening reception." },
  { id: "g-2", author: "Lakshmi Menon", title: "Google Review · Custom Lehenga", quote: "Superb stitching quality and neat finishing. They understood every detail of my custom lehenga and delivered right on time." },
  { id: "g-3", author: "Annmary Sebastian", title: "Google Review · Occasion Wear", quote: "Such warm, attentive one-on-one styling from the Athani studio team. Every custom outfit fit like a dream." },
  { id: "g-4", author: "Alexander Stewart", title: "Google Review · Bespoke Menswear", quote: "Spectacular handloom work. Stitched perfectly, and the fitting details are flawless." },
  { id: "g-5", author: "Deepa Varghese", title: "Google Review · Heritage Drape", quote: "Reasonable pricing for true couture craftsmanship. My silk saree ensemble fit comfortably without a single alteration." },
  { id: "g-6", author: "Sneha Thomas", title: "Google Review · Bridal Trousseau", quote: "Visited from abroad before our wedding week in Cochin—De Flores handled my fittings effortlessly and the final gown was breathtaking." },
  { id: "g-7", author: "Riya Mathew", title: "Google Review · Festive Lehenga", quote: "High-caliber fabrics and intricate handwork that matched exactly what we envisioned during the consultation." },
  { id: "g-8", author: "Haritha Nair", title: "Google Review · Party Wear", quote: "Friendly, cooperative staff and zero stress from first measurement to final pickup at the Athani atelier." },
  { id: "g-9", author: "Divya Krishnan", title: "Google Review · Reception Gown", quote: "My reception gown turned heads all evening. The drape, posture support, and subtle shimmer were unmatched." },
  { id: "g-10", author: "Fathima Nizar", title: "Google Review · Bridal Ensemble", quote: "Easily the finest boutique around Athani and Cochin for custom bridal and family occasion outfits—worth every visit." },
];

function ReviewCard({ item }: { item: PatronItem }) {
  return (
    <article className="w-[310px] sm:w-[360px] shrink-0 bg-white border border-line p-6 flex flex-col justify-between gap-4 hover:border-ink transition-colors duration-300">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-coral text-[12px] tracking-[0.14em]" aria-label="5 out of 5 stars">
            ★★★★★
          </span>
          {item.productId && (
            <Link
              href={productHref(item.productId)}
              className="text-[9px] uppercase tracking-[0.16em] text-grey hover:text-coral transition-colors"
            >
              View Attire →
            </Link>
          )}
        </div>

        <p className="font-serif text-[15px] sm:text-[16px] text-ink leading-[1.6] font-light">
          {item.quote.startsWith("“") ? item.quote : `“${item.quote}”`}
        </p>
      </div>

      <footer className="pt-3 border-t border-line/80 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] font-semibold text-ink">
            {item.author}
          </div>
          {item.title && (
            <div className="text-[10px] uppercase tracking-[0.14em] text-grey mt-0.5">
              {item.title}
            </div>
          )}
        </div>
      </footer>
    </article>
  );
}

export default function Testimonials({
  eyebrow = "4.9 ★ ON GOOGLE REVIEWS",
  title = "What our patrons say.",
  items,
}: TestimonialsProps) {
  const [displayItems, setDisplayItems] = useState<PatronItem[]>(
    items && items.length > 0 ? items : DEFAULT_TESTIMONIALS
  );
  const [sectionEyebrow, setSectionEyebrow] = useState(eyebrow);
  const [sectionTitle, setSectionTitle] = useState(title);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const fetchPatronReviews = async () => {
      try {
        const res = await fetch(apiUrl("/api/testimonials"));
        const data = await res.json();
        if (data?.success) {
          if (typeof data.eyebrow === "string" && data.eyebrow) setSectionEyebrow(data.eyebrow);
          if (typeof data.title === "string" && data.title) setSectionTitle(data.title);
          if (typeof data.is_visible === "boolean") setIsVisible(data.is_visible);
          if (Array.isArray(data.items) && data.items.length > 0) {
            setDisplayItems(data.items);
            return;
          }
        }
      } catch (err) {
        console.warn("Failed to fetch CMS testimonials:", err);
      }

      try {
        const res = await fetch(apiUrl("/api/products?patron=true"));
        const data = await res.json();
        const list: ApiPatronProduct[] = Array.isArray(data) ? data : data.products || [];
        if (list.length > 0) {
          const mapped: PatronItem[] = list
            .filter((p) => Boolean(p.isPatron))
            .map((p) => ({
              id: String(p.id),
              productId: String(p.id),
              title: p.title,
              quote: p.patronQuote || "“The silhouette and craftsmanship fit like a second skin.”",
              author: p.patronAuthor || "Patron of De Flores",
            }));
          if (mapped.length > 0) {
            setDisplayItems(mapped);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch patron testimonials:", err);
      }
    };

    fetchPatronReviews();
  }, []);

  if (!isVisible || displayItems.length === 0) return null;

  const midpoint = Math.ceil(displayItems.length / 2);
  const firstHalf = displayItems.slice(0, midpoint);
  const secondHalf = displayItems.slice(midpoint);
  const rowOneItems = firstHalf.length > 0 ? firstHalf : displayItems;
  const rowTwoItems = secondHalf.length > 0 ? secondHalf : displayItems;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="w-full py-14 sm:py-18 min-[900px]:py-24 border-t border-line bg-paper overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-2.5">
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-coral">
            {sectionEyebrow}
          </span>
          <h2
            id="testimonials-heading"
            className="font-serif text-[clamp(28px,4vw,48px)] font-normal text-ink leading-none"
          >
            {sectionTitle}
          </h2>
        </div>

        <span className="text-[10px] uppercase tracking-[0.18em] text-grey">
          Athani · Cochin Atelier · {displayItems.length} Featured Reviews
        </span>
      </div>

      <div className="space-y-5 relative">
        <div className="marquee-track overflow-hidden w-full">
          <div className="flex w-max gap-5 animate-marquee-left">
            {[...rowOneItems, ...rowOneItems].map((item, idx) => (
              <ReviewCard key={`row1-${item.id || idx}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="marquee-track overflow-hidden w-full">
          <div className="flex w-max gap-5 animate-marquee-right">
            {[...rowTwoItems, ...rowTwoItems].map((item, idx) => (
              <ReviewCard key={`row2-${item.id || idx}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

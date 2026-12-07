"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Placeholder from "./Placeholder";
import { apiUrl, collectionHref, productHref } from "../lib/api";

export interface FeaturedReleaseProduct {
  id?: string;
  name: string;
  price: string;
  image?: string;
  href?: string;
  isPatron?: boolean;
}

interface FeaturedReleaseProps {
  eyebrow?: string;
  headline?: string;
  subhead_link_text?: string;
  subhead_link_href?: string;
  items?: FeaturedReleaseProduct[];
}

interface ApiFeaturedProduct {
  id: string | number;
  title?: string;
  name?: string;
  price?: string;
  isPatron?: boolean;
  thumbnail?: string;
  images?: string[];
  imageUrl?: string;
  image?: string;
}

export default function FeaturedRelease({
  eyebrow = "FEATURED RELEASE",
  headline = "OUR PATRONS",
  subhead_link_text = "View All",
  subhead_link_href = "/collections/all",
  items,
}: FeaturedReleaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [animDone, setAnimDone] = useState(false);
  const [products, setProducts] = useState<FeaturedReleaseProduct[]>(items || []);

  useEffect(() => {
    const fetchPatrons = async () => {
      try {
        const res = await fetch(apiUrl("/api/products?patron=true"));
        const data = await res.json();
        const list: ApiFeaturedProduct[] = Array.isArray(data) ? data : data.products || [];
        if (list.length > 0) {
          const mapped: FeaturedReleaseProduct[] = list
            .filter((p) => Boolean(p.isPatron))
            .map((p) => ({
              id: String(p.id),
              name: p.title || p.name || "",
              price: p.price || "Haute Couture",
              image: p.thumbnail || p.images?.[0] || p.imageUrl || p.image,
              href: productHref(p.id),
              isPatron: true,
            }));
          setProducts(mapped);
        }
      } catch (err) {
        console.warn("Failed to fetch patron products on client:", err);
      }
    };
    fetchPatrons();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isInView && !hasScrolled && !animDone) {
      const timer = setTimeout(() => {
        setAnimDone(true);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [isInView, hasScrolled, animDone]);

  const handleScroll = () => {
    if (!hasScrolled && scrollRef.current && scrollRef.current.scrollLeft > 10) {
      setHasScrolled(true);
    }
  };

  const scroll = (direction: "left" | "right") => {
    setHasScrolled(true);
    if (!scrollRef.current) return;
    const distance = 340;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const shouldAnimate = isInView && !hasScrolled && !animDone;
  const displayProducts = products;

  if (displayProducts.length === 0) return null;

  const viewAllHref = subhead_link_href.startsWith("/collections/")
    ? collectionHref(subhead_link_href)
    : subhead_link_href;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-heading"
      className="w-full py-12 sm:py-16 min-[900px]:py-24 border-t border-line"
    >
      <div className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 flex flex-col gap-8">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-grey">
            {eyebrow}
          </span>
          <h2
            id="featured-heading"
            className="font-serif text-[clamp(28px,4vw,48px)] tracking-[0.08em] uppercase text-ink"
          >
            {headline}
          </h2>
        </div>

        <div className="flex items-center justify-between w-full pt-1">
          <Link
            href={viewAllHref}
            className="font-serif italic text-[14px] text-grey hover:text-coral transition-colors duration-200"
          >
            {subhead_link_text}
          </Link>
          {displayProducts.length > 3 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Scroll previous patron cards"
                onClick={() => scroll("left")}
                className="w-8 h-8 border border-line flex items-center justify-center hover:border-ink hover:text-ink text-grey transition-colors text-[13px]"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Scroll next patron cards"
                onClick={() => scroll("right")}
                className="w-8 h-8 border border-line flex items-center justify-center hover:border-ink hover:text-ink text-grey transition-colors text-[13px]"
              >
                →
              </button>
            </div>
          )}
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className={`w-full overflow-x-auto snap-x snap-mandatory flex gap-4 min-[900px]:gap-6 pb-4 scrollbar-none ${
            displayProducts.length <= 3 ? "justify-center" : "justify-start"
          }`}
        >
          {displayProducts.map((item, idx) => {
            const rawHref = item.href || (item.id ? productHref(item.id) : viewAllHref);
            const productHrefValue =
              item.id && rawHref.startsWith("/product/") && !rawHref.includes("?id=")
                ? productHref(item.id)
                : rawHref;
            return (
              <div
                key={item.id || item.name || idx}
                className={`shrink-0 w-[260px] sm:w-[280px] min-[900px]:w-[320px] snap-start flex flex-col items-center text-center group cursor-pointer ${
                  shouldAnimate ? "animate-peek" : ""
                }`}
              >
                <Link href={productHrefValue} className="relative w-full block">
                  <div className="relative w-full aspect-[2/3] overflow-hidden bg-phBg">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 260px, (max-width: 900px) 280px, 320px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        unoptimized={
                          typeof item.image === "string" &&
                          (item.image.startsWith("/uploads/") || item.image.startsWith("http"))
                        }
                      />
                    ) : (
                      <Placeholder ratio="2/3" label="PATRON" />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-6 h-6 bg-white text-ink flex items-center justify-center text-[14px] font-normal select-none pointer-events-none group-hover:bg-coral group-hover:text-white transition-colors"
                    >
                      +
                    </div>
                  </div>
                </Link>

                <Link
                  href={productHrefValue}
                  className="font-serif text-[16px] text-ink pt-3 hover:text-coral transition-colors"
                >
                  {item.name}
                </Link>
                <span className="font-serif text-[15px] text-grey pt-1">
                  {item.price}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

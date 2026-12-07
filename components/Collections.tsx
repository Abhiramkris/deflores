"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import Placeholder from "./Placeholder";
import type { Category } from "../lib/categories";
import { apiUrl, collectionHref, productMatchesCategory } from "../lib/api";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

interface CollectionsProps {
  categories?: Category[];
}

interface ApiCollectionProduct {
  id: string | number;
  category?: string;
  subcategory?: string;
}

export default function Collections({ categories: initialCategories }: CollectionsProps) {
  const [items, setItems] = useState<Category[]>(initialCategories || []);
  const [productList, setProductList] = useState<ApiCollectionProduct[] | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch(apiUrl("/api/categories")),
          fetch(apiUrl("/api/products")),
        ]);
        const catData = await catRes.json();
        if (catData.success && Array.isArray(catData.categories)) {
          setItems(catData.categories);
        }
        const prodData = await prodRes.json();
        const prods: ApiCollectionProduct[] = Array.isArray(prodData)
          ? prodData
          : prodData.products || [];
        setProductList(prods);
      } catch (err) {
        console.warn("Failed fetching categories client-side:", err);
      }
    };

    fetchFreshData();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="collections-heading"
      className="relative w-full py-14 sm:py-20 min-[900px]:py-28 border-t border-zinc-200/80 overflow-hidden bg-white"
    >
      <div aria-hidden="true" className="floral-bg-wrapper opacity-[0.04]" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-white via-white/85 to-white pointer-events-none" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 min-[900px]:px-12 flex flex-col gap-10">
        <div className="text-center flex flex-col items-center gap-2">
          <span
            id="collections-heading"
            className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-semibold text-coral block"
          >
            EXPLORE OUR ATELIER
          </span>
          <h2 className="font-serif text-[clamp(26px,3.5vw,44px)] font-normal text-zinc-950 tracking-tight">
            Signature Collections
          </h2>
        </div>

        <div
          className={
            items.length === 1
              ? "flex justify-center w-full"
              : items.length === 2
              ? "grid grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto gap-4 sm:gap-6 w-full"
              : "grid grid-cols-2 sm:grid-cols-3 min-[900px]:grid-cols-5 gap-3 sm:gap-4 min-[900px]:gap-6"
          }
        >
          {items.map((cat, idx) => {
            const delay = `${idx * 100}ms`;
            const transform = prefersReducedMotion
              ? "none"
              : isVisible
              ? "translateX(0)"
              : "translateX(-50px)";
            const transition = prefersReducedMotion
              ? `opacity 600ms ease-out ${delay}`
              : `transform 600ms ease-out ${delay}, opacity 600ms ease-out ${delay}`;

            const href = collectionHref(cat.key);
            const subCount = Array.isArray(cat.subcategories) ? cat.subcategories.length : 0;
            const assignedCount = productList
              ? productList.filter((p) =>
                  productMatchesCategory(p.category, p.subcategory, cat.key, cat.title)
                ).length
              : null;

            return (
              <div
                key={cat.key || idx}
                style={{
                  transform,
                  opacity: isVisible ? 1 : 0,
                  transition,
                  willChange: prefersReducedMotion ? "opacity" : "transform, opacity",
                }}
                className={`flex flex-col group ${
                  items.length === 1 ? "w-full max-w-[340px] sm:max-w-[400px]" : ""
                }`}
              >
                <Link href={href} className="block w-full">
                  <div className="glass-card w-full relative aspect-[2/3] overflow-hidden bg-zinc-950 shadow-sm group-hover:shadow-xl transition-all duration-500">
                    {cat.image ? (
                      <>
                        <Image
                          src={cat.image}
                          alt={cat.title}
                          fill
                          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 900px) 33vw, 20vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/25 pointer-events-none transition-opacity duration-300 group-hover:from-black/95" />

                        <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-3 flex items-center justify-between z-10 pointer-events-none">
                          {cat.tag && (
                            <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.2em] uppercase bg-black/60 text-white/90 px-2 py-0.5 backdrop-blur-md border border-white/10">
                              {cat.tag}
                            </span>
                          )}
                          {cat.num && (
                            <span className="text-[9px] sm:text-[10px] font-mono text-white/90 bg-black/60 px-1.5 py-0.5 backdrop-blur-md border border-white/10 ml-auto">
                              {cat.num}
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 min-[900px]:p-5 flex flex-col gap-1 z-10 text-left pointer-events-none">
                          <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.25em] font-semibold text-coral block drop-shadow-xs">
                            CATEGORY
                          </span>
                          <h3 className="font-serif text-[18px] sm:text-[22px] min-[900px]:text-[26px] text-white font-normal uppercase tracking-[0.06em] leading-tight drop-shadow-md">
                            {cat.title}
                          </h3>
                          <div className="flex items-center justify-between pt-1.5 sm:pt-2 mt-1 border-t border-white/20">
                            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-white/80 font-light">
                              {assignedCount !== null
                                ? `${assignedCount} ${assignedCount === 1 ? "Dress" : "Dresses"}`
                                : subCount > 0
                                ? `${subCount} ${subCount === 1 ? "Style" : "Styles"}`
                                : "Couture Pieces"}
                            </span>
                            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-medium text-coral group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                              Explore →
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <Placeholder ratio="2/3" label={cat.title.toUpperCase()} />
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

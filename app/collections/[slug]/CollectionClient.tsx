"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "../../../components/Nav";
import Footer from "../../../components/Footer";
import InquiryModal from "../../../components/InquiryModal";
import type { Category } from "../../../lib/categories";
import { apiUrl, collectionHref, normalizeCategoryKey, productHref, productMatchesCategory } from "../../../lib/api";

export interface CollectionProduct {
  id: string;
  title: string;
  price: string;
  category?: string;
  subcategory?: string;
  badge?: string;
  gender?: string;
  fabric?: string;
  craft?: string;
  description?: string;
  image: string;
}

interface CollectionClientProps {
  slug: string;
  cat: Category | null;
  allCategories: Category[];
  initialProducts: CollectionProduct[];
}

interface ApiCollectionProduct {
  id: string | number;
  title: string;
  price?: string;
  category?: string;
  subcategory?: string;
  badge?: string;
  gender?: string;
  fabric?: string;
  craft?: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
}

export default function CollectionClient({
  slug,
  cat,
  allCategories,
  initialProducts,
}: CollectionClientProps) {
  const [products, setProducts] = useState<CollectionProduct[]>(initialProducts);
  const [activeCategories, setActiveCategories] = useState<Category[]>(allCategories);
  const [activeCat, setActiveCat] = useState<Category | null>(cat);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(
    initialProducts.length > 0 ? slug : null
  );
  const [inquiryModalState, setInquiryModalState] = useState<{
    open: boolean;
    subject: string;
    message: string;
  }>({ open: false, subject: "", message: "" });
  const isLoading = loadedSlug !== slug && initialProducts.length === 0;
  const displayName = activeCat?.title || slug.replace(/-/g, " ");
  const subcategories = activeCat && Array.isArray(activeCat.subcategories) ? activeCat.subcategories : [];

  useEffect(() => {
    let cancelled = false;

    const fetchFreshCollection = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(apiUrl("/api/products")),
          fetch(apiUrl("/api/categories")),
        ]);

        let resolvedCat = cat;
        const catData = await catRes.json();
        if (catData.success && Array.isArray(catData.categories) && !cancelled) {
          setActiveCategories(catData.categories);
          const normSlug = normalizeCategoryKey(slug);
          const foundCat = (catData.categories as Category[]).find(
            (c) => normalizeCategoryKey(c.key) === normSlug || normalizeCategoryKey(c.title) === normSlug
          );
          if (foundCat) {
            resolvedCat = foundCat;
            setActiveCat(foundCat);
          } else {
            setActiveCat(null);
          }
        }

        const data = await prodRes.json();
        const list: ApiCollectionProduct[] = Array.isArray(data) ? data : data.products || [];
        if (!data.success && !Array.isArray(data)) return;

        const isAll = slug.toLowerCase() === "all";

        const matched = isAll
          ? list
          : list.filter((item) =>
              productMatchesCategory(
                item.category,
                item.subcategory,
                resolvedCat?.key || slug,
                resolvedCat?.title || slug
              )
            );

        const mapped: CollectionProduct[] = matched.map((item) => {
          const rawImgs = Array.isArray(item.images) ? item.images : [];
          const primary = item.thumbnail || rawImgs[0] || "/crop_green.png";
          return {
            id: String(item.id),
            title: item.title,
            price: item.price || "Haute Couture",
            category: item.category || resolvedCat?.title || "Bespoke",
            subcategory: item.subcategory || "",
            badge: item.badge || item.category || "Bespoke",
            gender: item.gender || "Women",
            fabric: item.fabric || "",
            craft: item.craft || "",
            description: item.description || "",
            image: primary,
          };
        });

        if (!cancelled) {
          setProducts(mapped);
          setLoadedSlug(slug);
        }
      } catch (err) {
        console.warn("Failed to refresh collection products:", err);
        if (!cancelled) {
          setLoadedSlug(slug);
        }
      }
    };

    fetchFreshCollection();

    return () => {
      cancelled = true;
    };
  }, [slug, cat]);

  return (
    <>
      <Nav categories={activeCategories} />
      <main className="min-h-screen bg-paper text-ink pb-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 pb-2">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href={collectionHref("all")} className="hover:text-ink transition-colors">
              Collections
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">{displayName}</span>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-grey block mb-1">
                {activeCat?.tag || "ATELIER ARCHIVE & RUNWAY PIECES"} {activeCat?.num ? `• NO. ${activeCat.num}` : ""}
              </span>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-normal text-ink">
                {displayName} Creations {isLoading ? "" : `(${products.length})`}
              </h1>
            </div>
            <span className="text-xs text-grey font-light">
              Bespoke made-to-measure tailoring & custom draping
            </span>
          </div>

          {isLoading ? (
            <div className="p-16 border border-line bg-white/50 text-center">
              <span className="text-[10px] font-bold tracking-widest uppercase text-grey block mb-2">
                ATELIER ARCHIVE
              </span>
              <p className="font-serif text-xl text-ink animate-pulse">
                Synchronizing Collection...
              </p>
            </div>
          ) : products.length > 0 ? (
            <section aria-labelledby="collection-creations-heading" className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    href={productHref(product.id)}
                    className="group border border-line bg-white flex flex-col overflow-hidden hover:border-ink transition-all duration-300 shadow-2xs hover:shadow-md"
                  >
                    <div className="relative aspect-[3/4] w-full bg-phBg overflow-hidden border-b border-line">
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={typeof product.image === "string" && (product.image.startsWith("http") || product.image.startsWith("/uploads/"))}
                      />
                      <div className="absolute top-3 left-3 bg-paper/95 text-ink text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 border border-line backdrop-blur-xs">
                        {product.badge || product.category || "Bespoke"}
                      </div>
                    </div>

                    <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-grey">
                          <span>{product.gender || "Women"}</span>
                          {product.fabric && <span>{product.fabric}</span>}
                        </div>

                        <h3 className="font-serif text-lg font-normal text-ink group-hover:text-coral transition-colors line-clamp-1">
                          {product.title}
                        </h3>

                        {product.craft && (
                          <p className="text-[11px] text-grey font-light line-clamp-1">
                            {product.craft}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-line/60 flex items-center justify-between">
                        <span className="font-serif text-base text-ink font-normal">
                          {product.price}
                        </span>
                        <span className="text-[10px] uppercase tracking-widest font-bold text-ink group-hover:text-coral transition-colors">
                          View Creation →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : (
            <div className="p-12 border border-line bg-white/50 text-center space-y-4">
              <span className="text-[10px] font-bold tracking-widest uppercase text-grey block">
                ATELIER ARCHIVE
              </span>
              <h3 className="text-xl font-serif font-normal text-ink">
                Atelier Collection Currently In Curation
              </h3>
              <p className="text-xs text-grey max-w-md mx-auto leading-relaxed font-light">
                Our bespoke tailoring team crafts individual commissions for {displayName}. Contact us to schedule an atelier preview or consultation in Cochin.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-4">
                <Link
                  href="/#bespoke"
                  className="inline-block bg-ink text-white hover:bg-coral text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors duration-200"
                >
                  Request Bespoke Commission
                </Link>
                <Link
                  href="/explore"
                  className="inline-block border border-line bg-paper text-ink hover:border-ink text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors duration-200"
                >
                  Explore All Creations
                </Link>
              </div>
            </div>
          )}

          {subcategories.length > 0 && (
            <section aria-labelledby="subcategories-heading" className="space-y-8">
              <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-grey block mb-1">
                    CURATED SILHOUETTES & VARIATIONS
                  </span>
                  <h2 id="subcategories-heading" className="text-xl sm:text-2xl font-serif font-normal text-ink">
                    Sub-Categories ({subcategories.length})
                  </h2>
                </div>
                <span className="text-xs text-grey font-light">
                  Tailored to your bespoke fit and color palette
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subcategories.map((sub, sIdx) => (
                  <div
                    key={sIdx}
                    className="border border-line bg-white/70 p-6 flex flex-col justify-between gap-4 transition-all hover:border-zinc-400 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[9px] font-mono text-grey uppercase tracking-wider">
                        <span>STYLE #{sIdx + 1 < 10 ? `0${sIdx + 1}` : sIdx + 1}</span>
                        <span className="text-coral">BESPOKE</span>
                      </div>
                      {sub.image && (
                        <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-100 my-2">
                          <Image
                            src={sub.image}
                            alt={sub.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 768px) 100vw, 33vw"
                          />
                        </div>
                      )}
                      <h3 className="text-base font-serif font-normal text-ink group-hover:text-coral transition-colors">
                        {sub.title}
                      </h3>
                      {sub.desc && (
                        <p className="text-xs text-grey leading-relaxed font-light">
                          {sub.desc}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-line/60 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          setInquiryModalState({
                            open: true,
                            subject: `Style Inquiry: ${sub.title} (${displayName})`,
                            message: `Hello, I would like to inquire about the "${sub.title}" style under ${displayName}.`,
                          })
                        }
                        className="text-[10px] uppercase tracking-widest font-bold text-ink group-hover:text-coral transition-colors cursor-pointer"
                      >
                        Inquire Style →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="border border-line bg-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[10px] font-bold tracking-widest uppercase text-coral">
                BESPOKE COMMISSION
              </span>
              <h3 className="text-2xl font-serif font-light text-ink">
                Desire a personalized {displayName}?
              </h3>
              <p className="text-xs text-grey leading-relaxed">
                Connect directly with our master drapers and artisans in Cochin to customize fabrics, hand-embroidery motifs, and measurements.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setInquiryModalState({
                    open: true,
                    subject: `Bespoke ${displayName} Consultation`,
                    message: `Hello, I would like to schedule a consultation for a bespoke ${displayName}.`,
                  })
                }
                className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3.5 transition-colors duration-200 select-none whitespace-nowrap cursor-pointer"
              >
                Book Consultation
              </button>
              <Link
                href="/"
                className="text-grey hover:text-ink text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
              >
                ← Return Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      {inquiryModalState.open && (
        <InquiryModal
          isOpen={inquiryModalState.open}
          onClose={() => setInquiryModalState({ open: false, subject: "", message: "" })}
          defaultSubject={inquiryModalState.subject}
          defaultMessage={inquiryModalState.message}
        />
      )}
    </>
  );
}

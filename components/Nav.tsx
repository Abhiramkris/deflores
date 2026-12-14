"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Category } from "../lib/categories";
import { apiUrl, collectionHref } from "../lib/api";

function BookIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="2.5" y="3.5" width="15" height="14" />
      <line x1="2.5" y1="7.5" x2="17.5" y2="7.5" />
      <line x1="6.5" y1="1.5" x2="6.5" y2="4.5" strokeLinecap="round" />
      <line x1="13.5" y1="1.5" x2="13.5" y2="4.5" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M12.5 12.5L17 17" strokeLinecap="round" />
    </svg>
  );
}

const defaultLinks: Category[] = [
  { key: "lehenga", title: "Lehenga", num: "01", tag: "BRIDAL & FESTIVE", image: "", description: "", subcategories: [] },
  { key: "gown", title: "Gown", num: "02", tag: "ROYAL SILHOUETTES", image: "", description: "", subcategories: [] },
  { key: "saree", title: "Saree", num: "03", tag: "HERITAGE DRAPES", image: "", description: "", subcategories: [] },
  { key: "party-wears", title: "Party Wear", num: "04", tag: "FESTIVE COUTURE", image: "", description: "", subcategories: [] },
  { key: "mens-wear", title: "Mens Wear", num: "05", tag: "SHARP TAILORING", image: "", description: "", subcategories: [] },
];

interface NavProps {
  categories?: Category[];
}

export default function Nav({ categories: propCategories }: NavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCategoryKey, setActiveCategoryKey] = useState<string | null>(null);
  const [clientCategories, setClientCategories] = useState<Category[]>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categoriesList =
    clientCategories.length > 0
      ? clientCategories
      : propCategories && propCategories.length > 0
      ? propCategories
      : defaultLinks;

  const activeCategory = categoriesList.find((c) => c.key === activeCategoryKey) || null;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(apiUrl("/api/categories"));
        const data = await res.json();
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          setClientCategories(data.categories);
        }
      } catch (err) {
        console.warn("Client nav category fetch warning:", err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openNotchCategory = (key: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveCategoryKey(key);
    setIsSearchOpen(false);
  };

  const scheduleCloseNotch = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveCategoryKey(null);
    }, 120);
  };

  const cancelCloseNotch = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/25 backdrop-blur-xs min-[960px]:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <header
        className="sticky top-3 z-50 w-full px-3 sm:px-6 pointer-events-none"
        onMouseLeave={scheduleCloseNotch}
      >
        <div className="relative mx-auto w-fit min-[960px]:w-full min-[960px]:max-w-[1160px] pointer-events-auto">
          <nav
            aria-label="Primary navigation"
            className="rounded-full bg-paper/80 backdrop-blur-xl border border-line/90 shadow-[0_8px_32px_rgba(26,26,26,0.08)] px-4 min-[960px]:px-5 h-12 min-[960px]:h-14 flex items-center justify-between gap-4 transition-all duration-300"
          >
            <div className="flex items-center gap-3 min-[960px]:hidden">
              <button
                type="button"
                onClick={() => {
                  setIsOpen((prev) => !prev);
                  setIsSearchOpen(false);
                  setActiveCategoryKey(null);
                }}
                aria-expanded={isOpen}
                aria-controls="nav-menu"
                aria-label="Toggle navigation menu"
                className="p-1.5 text-ink hover:text-coral transition-colors duration-200 cursor-pointer"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  {isOpen ? (
                    <path d="M4 4L16 16M4 16L16 4" />
                  ) : (
                    <path d="M3 6h14M3 10h14M3 14h14" />
                  )}
                </svg>
              </button>
            </div>

            <Link
              href="/"
              className="text-[14px] min-[960px]:text-[15px] tracking-[0.22em] font-serif uppercase text-ink hover:opacity-80 transition-opacity duration-200 whitespace-nowrap shrink-0 pr-1 min-[960px]:pr-0"
            >
              DE FLORES<span className="text-coral">.</span>
            </Link>

            <div className="hidden min-[960px]:flex items-center justify-center gap-1 lg:gap-2">
              {categoriesList.map((cat) => {
                const isActive = activeCategoryKey === cat.key;
                const href = collectionHref(cat.key);

                return (
                  <div
                    key={cat.key}
                    onMouseEnter={() => openNotchCategory(cat.key)}
                    className="relative"
                  >
                    <Link
                      href={href}
                      onClick={() => setActiveCategoryKey(null)}
                      className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.16em] font-medium transition-all duration-200 inline-flex items-center gap-1 whitespace-nowrap ${
                        isActive
                          ? "bg-ink text-white"
                          : "text-ink hover:text-coral hover:bg-white/60"
                      }`}
                    >
                      <span>{cat.title}</span>
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="hidden min-[960px]:flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen((prev) => !prev);
                  setActiveCategoryKey(null);
                  setIsOpen(false);
                }}
                aria-expanded={isSearchOpen}
                aria-label="Search collections"
                className={`p-2 rounded-full transition-colors duration-200 cursor-pointer ${
                  isSearchOpen
                    ? "bg-ink text-white"
                    : "text-ink hover:text-coral hover:bg-white/60"
                }`}
              >
                <SearchIcon />
              </button>

              <Link
                href="/blog/"
                className="text-[10px] uppercase tracking-[0.16em] font-medium text-ink hover:text-coral transition-colors duration-200 whitespace-nowrap"
              >
                Journal
              </Link>

              <Link
                href="/about/"
                className="text-[10px] uppercase tracking-[0.16em] font-medium text-ink hover:text-coral transition-colors duration-200 whitespace-nowrap"
              >
                About
              </Link>

              <Link
                href="/contact/"
                className="rounded-full bg-coral text-white hover:bg-ink transition-colors duration-200 px-4 py-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-medium select-none whitespace-nowrap shadow-xs"
              >
                <BookIcon />
                <span>Book Consultant</span>
              </Link>
            </div>
          </nav>

          {activeCategory && (
            <div
              onMouseEnter={cancelCloseNotch}
              onMouseLeave={scheduleCloseNotch}
              className="hidden min-[960px]:block absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[min(92vw,760px)] rounded-3xl bg-paper/95 backdrop-blur-2xl border border-line shadow-[0_24px_60px_rgba(26,26,26,0.14)] p-6 animate-notch-drop z-50"
            >
              <div className="grid grid-cols-12 gap-6 items-start">
                <div className="col-span-8 space-y-4 pr-4 border-r border-line/80">
                  <div className="flex items-center justify-between border-b border-line/70 pb-3">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-coral block">
                        {activeCategory.num || "01"} · {activeCategory.tag || "Haute Couture"}
                      </span>
                      <h3 className="font-serif text-xl uppercase tracking-[0.06em] text-ink">
                        {activeCategory.title} Collection
                      </h3>
                    </div>
                    <Link
                      href={collectionHref(activeCategory.key)}
                      onClick={() => setActiveCategoryKey(null)}
                      className="text-[10px] uppercase tracking-[0.18em] font-semibold text-coral hover:text-ink transition-colors whitespace-nowrap"
                    >
                      View All {activeCategory.title} →
                    </Link>
                  </div>

                  {Array.isArray(activeCategory.subcategories) && activeCategory.subcategories.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {activeCategory.subcategories.map((sub, sIdx) => (
                        <Link
                          key={sIdx}
                          href={collectionHref(activeCategory.key, sub.title)}
                          onClick={() => setActiveCategoryKey(null)}
                          className="group/sub rounded-xl px-3 py-2.5 bg-white/60 hover:bg-white border border-transparent hover:border-line transition-all flex items-center justify-between"
                        >
                          <span className="text-[11px] uppercase tracking-[0.14em] text-ink group-hover/sub:text-coral transition-colors">
                            {sub.title}
                          </span>
                          <span className="text-[10px] text-grey group-hover/sub:text-coral transition-colors">
                            →
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white/60 border border-line/70 p-4 flex items-center justify-between gap-4">
                      <p className="text-xs text-grey font-light leading-relaxed">
                        {activeCategory.description ||
                          `Explore handcrafted ${activeCategory.title.toLowerCase()} silhouettes tailored in our Cochin atelier.`}
                      </p>
                      <Link
                        href={collectionHref(activeCategory.key)}
                        onClick={() => setActiveCategoryKey(null)}
                        className="shrink-0 rounded-full bg-ink text-white hover:bg-coral px-4 py-2 text-[10px] uppercase tracking-[0.16em] font-medium transition-colors"
                      >
                        Explore
                      </Link>
                    </div>
                  )}
                </div>

                <div className="col-span-4 space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-grey block pb-1">
                    Atelier Links
                  </span>
                  <div className="flex flex-col gap-1.5 text-[11px] uppercase tracking-[0.16em]">
                    <Link
                      href="/explore/"
                      onClick={() => setActiveCategoryKey(null)}
                      className="text-ink hover:text-coral transition-colors py-1"
                    >
                      Explore Full Archive →
                    </Link>
                    <Link
                      href="/gallery/"
                      onClick={() => setActiveCategoryKey(null)}
                      className="text-ink hover:text-coral transition-colors py-1"
                    >
                      Atelier Gallery →
                    </Link>
                    <Link
                      href="/blog/"
                      onClick={() => setActiveCategoryKey(null)}
                      className="text-ink hover:text-coral transition-colors py-1"
                    >
                      Journal &amp; Runway →
                    </Link>
                    <Link
                      href="/founder/"
                      onClick={() => setActiveCategoryKey(null)}
                      className="text-ink hover:text-coral transition-colors py-1"
                    >
                      The Founder →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isSearchOpen && (
            <div className="hidden min-[960px]:flex absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[min(90vw,640px)] rounded-full bg-paper/95 backdrop-blur-2xl border border-line shadow-[0_20px_50px_rgba(26,26,26,0.14)] px-5 py-2.5 items-center gap-3 animate-notch-drop z-50">
              <SearchIcon />
              <form
                action="/explore/"
                method="GET"
                className="flex-1 flex items-center"
                onSubmit={() => setIsSearchOpen(false)}
              >
                <input
                  type="search"
                  name="q"
                  placeholder="Search couture, lehenga, saree, gown..."
                  autoFocus
                  className="w-full bg-transparent text-[12px] text-ink placeholder:text-grey tracking-wider uppercase outline-none"
                />
              </form>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="text-grey hover:text-ink text-[10px] uppercase tracking-widest px-2 py-1 cursor-pointer"
              >
                Close
              </button>
            </div>
          )}
        </div>

        {isOpen && (
          <div
            id="nav-menu"
            className="min-[960px]:hidden pointer-events-auto mt-2.5 mx-auto max-w-[440px] max-h-[calc(100vh-84px)] overflow-y-auto rounded-3xl bg-paper/95 backdrop-blur-2xl border border-line shadow-[0_24px_60px_rgba(26,26,26,0.18)] p-5 flex flex-col gap-4 animate-mobile-slide"
          >
            <form
              action="/explore/"
              method="GET"
              className="flex items-center gap-2.5 rounded-full bg-white border border-line px-4 py-2.5"
              onSubmit={() => setIsOpen(false)}
            >
              <SearchIcon />
              <input
                type="search"
                name="q"
                placeholder="Search couture, lehenga, saree..."
                className="w-full bg-transparent text-[11px] text-ink placeholder:text-grey tracking-wider uppercase outline-none"
              />
            </form>

            <div className="flex flex-col gap-2">
              {categoriesList.map((cat) => {
                const href = collectionHref(cat.key);
                const hasSubs = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;

                return (
                  <div key={cat.key} className="flex flex-col gap-1 py-1">
                    <Link
                      href={href}
                      onClick={() => setIsOpen(false)}
                      className="text-[12px] uppercase tracking-[0.2em] font-medium text-ink hover:text-coral transition-colors duration-200"
                    >
                      {cat.title}
                    </Link>

                    {hasSubs && (
                      <div className="pl-3 flex flex-col gap-1 border-l border-line/60 ml-1 mt-0.5">
                        {cat.subcategories.map((sub, sIdx) => (
                          <Link
                            key={sIdx}
                            href={collectionHref(cat.key, sub.title)}
                            onClick={() => setIsOpen(false)}
                            className="text-[10px] uppercase tracking-widest text-grey hover:text-coral transition-colors py-0.5 text-left"
                          >
                            · {sub.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-line grid grid-cols-2 gap-2.5 text-[10px] uppercase tracking-[0.18em] font-medium">
              <Link
                href="/blog/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                Journal &amp; Runway
              </Link>
              <Link
                href="/about/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                About Us
              </Link>
              <Link
                href="/explore/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                Explore All
              </Link>
              <Link
                href="/founder/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                The Founder
              </Link>
              <Link
                href="/gallery/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                Atelier Gallery
              </Link>
              <Link
                href="/contact/"
                onClick={() => setIsOpen(false)}
                className="text-ink hover:text-coral transition-colors py-1"
              >
                Contact Studio
              </Link>
            </div>

            <Link
              href="/contact/"
              onClick={() => setIsOpen(false)}
              className="w-full rounded-full bg-coral text-white hover:bg-ink transition-colors duration-200 py-3 px-4 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.18em] font-medium select-none"
            >
              <BookIcon />
              <span>BOOK CONSULTANT</span>
            </Link>
          </div>
        )}
      </header>
    </>
  );
}

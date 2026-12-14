"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Category } from "../lib/categories";
import { apiUrl, collectionHref } from "../lib/api";
import InquiryModal from "./InquiryModal";

function PhoneIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
      />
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
  const [isScrolling, setIsScrolling] = useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [clientCategories, setClientCategories] = useState<Category[]>([]);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categoriesList =
    clientCategories.length > 0
      ? clientCategories
      : propCategories && propCategories.length > 0
      ? propCategories
      : defaultLinks;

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
    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 700);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  return (
    <>
      {(isOpen || isSearchOpen) && (
        <div
          className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px]"
          onClick={() => {
            setIsOpen(false);
            setIsSearchOpen(false);
          }}
          aria-hidden="true"
        />
      )}

      <header className="sticky top-0 z-50 w-full bg-white border-b border-line">
        <nav
          aria-label="Primary navigation"
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 grid grid-cols-[1fr_auto_1fr] items-center"
        >
          <div className="flex items-center gap-1 sm:gap-2 justify-self-start">
            <button
              type="button"
              onClick={() => {
                setIsOpen((prev) => !prev);
                setIsSearchOpen(false);
              }}
              aria-expanded={isOpen}
              aria-controls="nav-notch-menu"
              aria-label="Toggle navigation menu"
              className="flex items-center gap-2.5 py-2 pr-2 text-ink hover:text-coral transition-colors duration-200 cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                {isOpen ? (
                  <path d="M4 4L16 16M4 16L16 4" />
                ) : (
                  <path d="M2.5 6h15M2.5 10h15M2.5 14h15" />
                )}
              </svg>
              <span className="hidden sm:inline-block text-[10px] uppercase tracking-[0.22em] font-medium">
                {isOpen ? "Close" : "Menu"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setIsOpen(false);
              }}
              aria-expanded={isSearchOpen}
              aria-label="Search collections"
              className="p-2 text-ink hover:text-coral transition-colors duration-200 cursor-pointer"
            >
              <SearchIcon />
            </button>
          </div>

          <div className="justify-self-center text-center">
            <Link
              href="/"
              onClick={() => {
                setIsOpen(false);
                setIsSearchOpen(false);
              }}
              className="text-[16px] sm:text-[18px] tracking-[0.26em] font-serif uppercase text-ink hover:opacity-80 transition-opacity duration-200 whitespace-nowrap"
            >
              DE FLORES<span className="text-coral">.</span>
            </Link>
          </div>

          <div className="flex items-center justify-end justify-self-end">
            <Link
              href="/explore/"
              onClick={() => {
                setIsOpen(false);
                setIsSearchOpen(false);
              }}
              className="bg-ink text-white hover:bg-coral transition-colors duration-200 px-3.5 sm:px-5 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-medium whitespace-nowrap shadow-[0_4px_14px_rgba(26,26,26,0.16)]"
            >
              Explore
            </Link>
          </div>
        </nav>

        {isSearchOpen && (
          <div className="absolute left-0 right-0 top-full z-50 px-4 sm:px-6">
            <div className="mx-auto max-w-[760px] bg-white border border-t-0 border-line shadow-[0_20px_50px_rgba(26,26,26,0.14)] px-5 py-3.5 flex items-center gap-3 animate-notch-drop">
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
          </div>
        )}

        {isOpen && (
          <div
            id="nav-notch-menu"
            className="absolute left-0 right-0 top-full z-50 px-3 sm:px-6"
          >
            <div className="mx-auto max-w-[1160px] bg-white border border-t-0 border-line shadow-[0_24px_64px_rgba(26,26,26,0.16)] p-5 sm:p-8 max-h-[calc(100vh-80px)] overflow-y-auto animate-notch-drop">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-8 space-y-5">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-grey">
                      Collections
                    </span>
                    <Link
                      href="/explore/"
                      onClick={() => setIsOpen(false)}
                      className="text-[10px] uppercase tracking-[0.2em] font-medium text-coral hover:text-ink transition-colors"
                    >
                      View All Pieces →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {categoriesList.map((cat) => {
                      const href = collectionHref(cat.key);
                      const hasSubs = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;

                      return (
                        <div key={cat.key} className="space-y-1.5">
                          <Link
                            href={href}
                            onClick={() => setIsOpen(false)}
                            className="text-[12px] uppercase tracking-[0.18em] font-medium text-ink hover:text-coral transition-colors block"
                          >
                            {cat.title}
                          </Link>

                          {hasSubs && (
                            <div className="pl-2.5 flex flex-col gap-1 border-l border-line">
                              {cat.subcategories.map((sub, sIdx) => (
                                <Link
                                  key={sIdx}
                                  href={collectionHref(cat.key, sub.title)}
                                  onClick={() => setIsOpen(false)}
                                  className="text-[10px] uppercase tracking-widest text-grey hover:text-coral transition-colors py-0.5 text-left"
                                >
                                  {sub.title}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="space-y-1.5">
                      <Link
                        href="/kids-wear/"
                        onClick={() => setIsOpen(false)}
                        className="text-[12px] uppercase tracking-[0.18em] font-medium text-ink hover:text-coral transition-colors inline-flex items-center gap-2"
                      >
                        <span>Kids Wear</span>
                        <span className="bg-coral text-white text-[8px] uppercase tracking-[0.16em] px-1.5 py-0.5 font-semibold">
                          New
                        </span>
                      </Link>
                      <p className="text-[10px] uppercase tracking-wider text-grey">
                        Launching Soon · Join Waitlist
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 md:border-l md:border-line md:pl-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-grey block border-b border-line pb-2.5">
                      Atelier
                    </span>
                    <div className="flex flex-col gap-2 text-[11px] uppercase tracking-[0.18em] font-medium">
                      <Link
                        href="/explore/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        Explore Archive
                      </Link>
                      <Link
                        href="/blog/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        Journal &amp; Runway
                      </Link>
                      <Link
                        href="/gallery/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        Atelier Gallery
                      </Link>
                      <Link
                        href="/about/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        About Us
                      </Link>
                      <Link
                        href="/founder/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        The Founder
                      </Link>
                      <Link
                        href="/contact/"
                        onClick={() => setIsOpen(false)}
                        className="text-ink hover:text-coral transition-colors py-1"
                      >
                        Contact Studio
                      </Link>
                    </div>
                  </div>

                  <Link
                    href="/contact/"
                    onClick={() => setIsOpen(false)}
                    className="w-full bg-coral text-white hover:bg-ink transition-colors duration-200 py-3 px-4 text-center text-[10px] uppercase tracking-[0.2em] font-medium"
                  >
                    Book Private Consultation
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <button
        type="button"
        onClick={() => setIsCallModalOpen(true)}
        aria-label="Book a Call"
        className={`fixed bottom-5 right-5 z-40 bg-coral text-white hover:bg-ink border border-coral hover:border-ink flex items-center justify-center shadow-[0_10px_30px_rgba(26,26,26,0.22)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
          isScrolling ? "px-3.5 py-3.5 gap-0" : "px-5 py-3.5 gap-2.5"
        }`}
      >
        <PhoneIcon />
        <span
          className={`text-[10px] uppercase tracking-[0.2em] font-medium whitespace-nowrap overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isScrolling ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
          }`}
        >
          Book a Call
        </span>
      </button>

      {isCallModalOpen && (
        <InquiryModal
          isOpen={isCallModalOpen}
          onClose={() => setIsCallModalOpen(false)}
          defaultSubject="Atelier Call Request"
          defaultMessage="Hello, I would like to book a private call with a De Flores stylist."
        />
      )}
    </>
  );
}

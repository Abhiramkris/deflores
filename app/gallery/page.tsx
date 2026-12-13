"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import { apiUrl } from "../../lib/api";

interface GalleryImage {
  id: number;
  imageUrl: string;
  description: string;
  aspectRatio: number;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch(apiUrl("/api/gallery"));
        const data = await res.json();
        if (data.success) {
          setImages(data.images);
        }
      } catch (err) {
        console.error("Error loading gallery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <main className="w-full py-12 sm:py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 space-y-12">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">Atelier Gallery</span>
          </div>

          <div className="text-left space-y-4 border-b border-line pb-8">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-coral block">
              EDITORIAL ARCHIVE
            </span>
            <h1 className="font-serif text-[clamp(32px,4.5vw,52px)] font-normal tracking-tight text-ink">
              Atelier Gallery
            </h1>
            <p className="text-grey text-xs sm:text-sm font-light max-w-xl leading-relaxed tracking-wide">
              Bespoke gown fittings, textile drapes, and backstage editorial captures from our Cochin studio.
            </p>
          </div>

          {loading ? (
            <div className="text-center font-serif text-lg py-24 animate-pulse">
              Syncing gallery archive...
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-5 space-y-5">
              {images.map((item) => (
                <div
                  key={item.id}
                  className="break-inside-avoid relative w-full overflow-hidden border border-line bg-phBg group"
                >
                  <div
                    className="relative w-full overflow-hidden"
                    style={{ aspectRatio: item.aspectRatio || 0.667 }}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.description || "Gallery Photo"}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                      <span className="text-[10px] tracking-widest uppercase text-white font-semibold">
                        {item.description || "HAUTE COUTURE"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

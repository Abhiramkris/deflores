import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import { collectionHref } from "../../lib/api";

export const metadata: Metadata = {
  title: "The Founder — Anisree Sreeraj | De Flores Haute Couture",
  description:
    "Meet Anisree Sreeraj, Founder & Creative Head of De Flores Haute Couture in Athani, Cochin.",
};

export default function FounderPage() {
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
            <Link href="/about/" className="hover:text-ink transition-colors">
              About Us
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">Founder</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-center">
            <div className="lg:col-span-5 relative aspect-[3/4.2] w-full bg-phBg overflow-hidden border border-line">
              <Image
                src="/crop_white.png"
                alt="Anisree Sreeraj - Founder of De Flores"
                fill
                className="object-cover transition-all duration-700"
                sizes="(max-width: 1024px) 100vw, 40vw"
                priority
              />
              <div className="absolute bottom-5 left-5 right-5 bg-paper/95 backdrop-blur-md p-5 border border-line text-left">
                <h2 className="font-serif text-lg font-normal text-ink">
                  Anisree Sreeraj
                </h2>
                <p className="text-[10px] font-semibold text-coral uppercase tracking-[0.2em] mt-1">
                  Founder & Creative Head
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8 text-left">
              <div className="space-y-4">
                <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-coral block">
                  THE CREATIVE VISIONARY
                </span>
                <h1 className="font-serif text-[clamp(32px,4.5vw,52px)] font-normal leading-tight text-ink">
                  Crafting Class,<br />Inspiring Royalty
                </h1>
                <div className="w-16 h-[1px] bg-line" />
              </div>

              <div className="space-y-5 text-[14px] sm:text-[15px] text-ink/85 leading-[1.8] font-light">
                <p>
                  Anisree Sreeraj is the founder and creative head of De Flores Haute Couture. An IT professional turned fashion designer, she took the leap into couture entrepreneurship to bring precision, bespoke fit, and contemporary elegance to customized dressmaking.
                </p>
                <p>
                  After beginning her fashion career designing ensembles for diverse celebrations, she focused on bespoke bridal outfits and occasion wear—building De Flores on an enduring love for textiles, pattern geometry, and personal craftsmanship.
                </p>
                <p>
                  For Anisree, designing is an intimate dialogue. Every fabric—from pure Kanchipuram zari silks to hand-sequined tulle—is shaped with close attention to drape, posture, and detail so every woman feels unmistakably herself.
                </p>
              </div>

              <div className="pt-6 border-t border-line flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-grey">
                    Connect
                  </span>
                  <a
                    href="https://www.instagram.com/anisree.sreeraj"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold uppercase tracking-widest text-ink underline hover:text-coral transition-colors"
                  >
                    @anisree.sreeraj
                  </a>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/contact/"
                    className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                  >
                    Book Consultation
                  </Link>
                  <Link
                    href={collectionHref("all")}
                    className="border border-line hover:border-ink text-ink text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                  >
                    Explore Couture →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

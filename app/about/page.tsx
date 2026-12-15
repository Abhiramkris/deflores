import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import { collectionHref } from "../../lib/api";

export const metadata: Metadata = {
  title: "About Us | De Flores Haute Couture — Cochin Atelier",
  description:
    "Discover the story of De Flores Haute Couture in Athani, Cochin—founded by Anisree Sreeraj to craft bespoke bridal heirlooms, gowns, lehengas, and luxury pret attire.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <main className="w-full py-12 sm:py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 space-y-20">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">About Us</span>
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-coral block">
                OUR ATELIER · COCHIN · EST. 2025
              </span>
              <h1 className="font-serif text-[clamp(34px,5vw,60px)] font-normal text-ink leading-[1.06]">
                Custom Craft. Contemporary Form.
              </h1>
              <p className="text-[15px] sm:text-[16px] leading-[1.8] text-ink/85 font-light">
                De Flores Haute Couture is a bespoke bridal and occasion-wear atelier in Athani, Cochin. Born from founder Anisree Sreeraj’s transition from technology into couture design, the house pairs architectural tailoring with South Indian handloom heritage and intricate hand embroidery.
              </p>
              <p className="text-[14px] sm:text-[15px] leading-[1.8] text-grey font-light">
                Every gown, bridal lehenga, saree, and festive ensemble is drafted individually to each patron’s measurements—never mass-produced, always balanced for effortless movement from morning ceremonies to evening receptions.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/contact/"
                  className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-7 py-3.5 transition-colors"
                >
                  Book Studio Appointment
                </Link>
                <Link
                  href="/founder/"
                  className="border border-line hover:border-ink text-ink text-[11px] uppercase tracking-[0.18em] font-medium px-7 py-3.5 transition-colors"
                >
                  Meet The Founder →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] bg-phBg border border-line overflow-hidden">
                <Image
                  src="/newimages/IMG_1058.webp"
                  alt="De Flores Bridal Couture Silhouette"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative aspect-[3/4] bg-phBg border border-line overflow-hidden mt-8">
                <Image
                  src="/new_images2/IMG_1077.webp"
                  alt="De Flores Handwoven Silk Draping"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
            </div>
          </section>

          <section className="border-t border-b border-line py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-coral block">
                01 / MADE TO MEASURE
              </span>
              <h2 className="font-serif text-2xl font-normal text-ink">
                Personal Pattern Drafting
              </h2>
              <p className="text-[14px] text-grey leading-relaxed font-light">
                Each garment is patterned around your exact proportions, posture, and heel height—ensuring second-skin comfort without heavy alterations.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-coral block">
                02 / HERITAGE & HANDWORK
              </span>
              <h2 className="font-serif text-2xl font-normal text-ink">
                Pure Silks & Hand Zardozi
              </h2>
              <p className="text-[14px] text-grey leading-relaxed font-light">
                We source pure-zari Kanchipuram silks, raw silks, and fine georgettes directly from weaver cooperatives and finish them with artisan handwork.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-coral block">
                03 / STUDIO & VIRTUAL
              </span>
              <h2 className="font-serif text-2xl font-normal text-ink">
                Cochin & Worldwide Brides
              </h2>
              <p className="text-[14px] text-grey leading-relaxed font-light">
                Located minutes from Cochin International Airport for local and visiting NRI families, with guided virtual fittings and worldwide dispatch.
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-line p-8 sm:p-12">
            <div className="lg:col-span-5 relative aspect-[4/5] w-full bg-phBg border border-line overflow-hidden">
              <Image
                src="/founder.jpg"
                alt="Anisree Sreeraj - Founder of De Flores Haute Couture"
                fill
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-coral block">
                CREATIVE DIRECTION
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink leading-tight">
                Anisree Sreeraj, Founder & Creative Head
              </h2>
              <p className="text-[14px] sm:text-[15px] text-grey leading-[1.8] font-light">
                Blending analytical precision from her earlier career in IT with an instinct for romantic draping and bridal detail, Anisree founded De Flores so women could experience genuinely bespoke couture tailored around individuality.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-line/70 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-ink block">
                    Studio Address
                  </span>
                  <p className="text-grey leading-relaxed font-light">
                    AVRA 38, AVRA Line, Near Airport Road, Athani, Cochin, Kerala 683585
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-ink block">
                    Hours & Appointments
                  </span>
                  <p className="text-grey leading-relaxed font-light">
                    Mon – Sat: 10:00 AM – 7:00 PM<br />
                    +91 8848 200 541 · +91 8714 274 890
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={collectionHref("all")}
                  className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                >
                  View Collections
                </Link>
                <Link
                  href="/blog/"
                  className="border border-line hover:border-ink text-ink text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                >
                  Read Journal & Runway News →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

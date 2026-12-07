import { Suspense } from "react";
import ProductQueryClient from "./ProductQueryClient";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";

export default function DynamicProductPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col justify-between bg-paper text-ink">
          <Nav />
          <div className="flex-1 flex flex-col items-center justify-center py-32">
            <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-grey mb-3">
              Atelier Archive
            </span>
            <div className="font-serif text-2xl uppercase tracking-wider text-ink animate-pulse">
              Synchronizing Details...
            </div>
          </div>
          <Footer />
        </div>
      }
    >
      <ProductQueryClient />
    </Suspense>
  );
}

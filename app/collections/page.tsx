import { Suspense } from "react";
import CollectionQueryClient from "./CollectionQueryClient";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";

export default function DynamicCollectionPage() {
  return (
    <Suspense
      fallback={
        <>
          <Nav />
          <main className="min-h-screen bg-paper text-ink py-32 flex flex-col items-center justify-center">
            <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-grey mb-3">
              Atelier Archive
            </span>
            <div className="font-serif text-2xl uppercase tracking-wider text-ink animate-pulse">
              Loading Collection...
            </div>
          </main>
          <Footer />
        </>
      }
    >
      <CollectionQueryClient />
    </Suspense>
  );
}

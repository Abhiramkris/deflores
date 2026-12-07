"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiUrl, collectionHref } from "../lib/api";

export default function BackgroundPrefetch() {
  const router = useRouter();

  useEffect(() => {
    const prefetchAssets = () => {
      const routes = [
        "/explore",
        "/product/",
        collectionHref("all"),
        collectionHref("lehenga"),
        collectionHref("gown"),
        collectionHref("saree"),
      ];

      for (const route of routes) {
        try {
          router.prefetch(route);
        } catch {}
      }

      const endpoints = [apiUrl("/api/products"), apiUrl("/api/categories")];

      for (const url of endpoints) {
        try {
          fetch(url, { priority: "low" } as RequestInit).catch(() => {});
        } catch {}
      }
    };

    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        const handle = window.requestIdleCallback(prefetchAssets, { timeout: 3000 });
        return () => window.cancelIdleCallback(handle);
      } else {
        const timer = setTimeout(prefetchAssets, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [router]);

  return null;
}

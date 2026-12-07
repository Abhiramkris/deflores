"use client";

import { usePathname, useSearchParams } from "next/navigation";
import CollectionClient from "./[slug]/CollectionClient";

export default function CollectionQueryClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const querySlug = searchParams.get("slug");
  const pathMatch = pathname.match(/^\/collections\/([^/]+)/);
  const resolvedSlug = querySlug || (pathMatch ? pathMatch[1] : "all");

  return (
    <CollectionClient
      slug={resolvedSlug}
      cat={null}
      allCategories={[]}
      initialProducts={[]}
    />
  );
}

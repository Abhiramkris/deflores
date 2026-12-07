"use client";

import { usePathname, useSearchParams } from "next/navigation";
import ProductClient from "./[id]/ProductClient";

export default function ProductQueryClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const queryId = searchParams.get("id");
  const pathMatch = pathname.match(/^\/product\/([^/]+)/);
  const resolvedId = queryId || (pathMatch ? pathMatch[1] : "");

  return <ProductClient id={resolvedId} />;
}

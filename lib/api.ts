const isStaticExport = process.env.NEXT_PUBLIC_OUTPUT_MODE === "export";

export const API_BASE_URL = isStaticExport
  ? "https://deflores-mu.vercel.app"
  : "";

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

export function productHref(id: string | number): string {
  return `/product/?id=${encodeURIComponent(String(id))}`;
}

export function collectionHref(slug: string, sub?: string): string {
  const cleanSlug = slug.replace(/^\/collections\//, "").replace(/\/$/, "");
  const query = new URLSearchParams({ slug: cleanSlug || "all" });
  if (sub) {
    query.set("sub", sub);
  }
  return `/collections/?${query.toString()}`;
}

export function normalizeCategoryKey(value?: string | null): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function productMatchesCategory(
  productCategory?: string | null,
  productSubcategory?: string | null,
  categoryKey?: string | null,
  categoryTitle?: string | null
): boolean {
  const targets = [categoryKey, categoryTitle]
    .map((t) => normalizeCategoryKey(t))
    .filter(Boolean);

  if (targets.length === 0) return false;

  const prodCat = normalizeCategoryKey(productCategory);
  const prodSub = normalizeCategoryKey(productSubcategory);

  return targets.some((target) => {
    const singularTarget = target.endsWith("s") ? target.slice(0, -1) : target;
    const singularCat = prodCat.endsWith("s") ? prodCat.slice(0, -1) : prodCat;
    return Boolean(
      (prodCat && (prodCat === target || singularCat === singularTarget)) ||
      (prodSub && prodSub === target)
    );
  });
}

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

export const CONTACT_API_URL =
  "https://bloggfeature.certifyied.workers.dev/adminApiBlog/api/contact?projectId=ea7a0d01-5d1f-4559-bf15-5e87ac8d751a";

export interface ContactPayload {
  sender_name: string;
  sender_email: string;
  phone_number: string;
  subject: string;
  message: string;
}

export async function submitContactInquiry(
  payload: ContactPayload
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(CONTACT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return { ok: true };
    }
    return { ok: false, error: data.error || "Failed to submit form" };
  } catch {
    return { ok: false, error: "Network error occurred." };
  }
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

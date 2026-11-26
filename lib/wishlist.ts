export const WISH_KEY = "dk-wishlist";
export const WISH_EVENT = "dk-wishlist";

export function readWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeWishlist(slugs: string[]) {
  localStorage.setItem(WISH_KEY, JSON.stringify(slugs));
  window.dispatchEvent(new Event(WISH_EVENT));
}

export function toggleWishlist(slug: string) {
  const current = readWishlist();
  const next = current.includes(slug) ? current.filter((item) => item !== slug) : [slug, ...current];
  writeWishlist(next);
  return next.includes(slug);
}

export const CART_KEY = "dk-cart";
export const CART_EVENT = "dk-cart";

export type CartLine = { slug: string; qty: number };

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((line) => line && typeof line.slug === "string")
      .map((line) => ({ slug: line.slug, qty: Math.max(1, Number(line.qty) || 1) }));
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(slug: string) {
  const lines = readCart();
  const existing = lines.find((line) => line.slug === slug);
  if (existing) existing.qty += 1;
  else lines.unshift({ slug, qty: 1 });
  writeCart(lines);
}

export function setCartQty(slug: string, qty: number) {
  const lines = qty < 1 ? readCart().filter((line) => line.slug !== slug) : readCart().map((line) => (line.slug === slug ? { ...line, qty } : line));
  writeCart(lines);
}

export function cartCount(lines = readCart()) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

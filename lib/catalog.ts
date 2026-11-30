export type CatalogProduct = {
  slug: string;
  name: string;
  price: number;
  price_label: string;
  tier: string | null;
  badge: string | null;
  badge_color: string;
  eta: string | null;
  image: string;
  gallery?: string[];
  video?: string | null;
  description: string | null;
  deity: string | null;
  colour: string | null;
  sizes?: string[];
  swatches?: { name: string; hex: string }[];
  rating?: number;
  review_count?: number;
  category: string | null;
};

export type HomeBanner = {
  eyebrow: string | null;
  title: string;
  sub: string | null;
  cta: string | null;
  href: string | null;
  cta2: string | null;
  note: string | null;
  img: string;
  img2: string | null;
  alt: string;
  chipTop: string | null;
  chip: string | null;
  bg: string;
};

export type HomeReview = {
  name: string;
  city: string | null;
  quote: string;
  rating: number;
};

export type HomeVideo = {
  label: string;
  title: string;
  poster: string;
  video: string | null;
  href: string | null;
};

export type HomePayload = {
  settings: Record<string, string>;
  banners: HomeBanner[];
  tabs: { key: string; name: string; products: CatalogProduct[] }[];
  reviews: HomeReview[];
  videos: HomeVideo[];
};

const API = process.env.API_URL ?? "http://127.0.0.1:8010/api";

async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function getHome() {
  return read<HomePayload>("/home");
}

export type ShopCategory = { name: string; slug: string };

export function getCategories() {
  return read<ShopCategory[]>("/categories");
}

export function getProducts(filters?: { colour?: string; category?: string; deity?: string; size?: string; rating?: string; max?: string }) {
  const params = new URLSearchParams();
  if (filters?.colour) params.set("colour", filters.colour);
  if (filters?.category) params.set("category", filters.category);
  if (filters?.deity) params.set("deity", filters.deity);
  if (filters?.size) params.set("size", filters.size);
  if (filters?.rating) params.set("rating", filters.rating);
  if (filters?.max) params.set("max", filters.max);
  const query = params.toString();
  return read<CatalogProduct[]>(`/products${query ? `?${query}` : ""}`);
}

export type ProductDetail = CatalogProduct & { suggestions?: CatalogProduct[] };

export function getProduct(slug: string) {
  return read<ProductDetail>(`/products/${encodeURIComponent(slug)}`);
}

export function getSettings() {
  return read<Record<string, string>>("/settings");
}

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  image: string | null;
  author: string;
  published_label: string | null;
  body?: string;
};

export function getBlogs() {
  return read<BlogPost[]>("/blogs");
}

export function getBlog(slug: string) {
  return read<BlogPost>(`/blogs/${encodeURIComponent(slug)}`);
}

export type ShopPage = {
  slug: string;
  title: string;
  eyebrow: string | null;
  summary: string | null;
  body: string;
};

export type ShopFaq = { question: string; answer: string };

export function getPage(slug: string) {
  return read<ShopPage>(`/pages/${encodeURIComponent(slug)}`);
}

export function getFaqs() {
  return read<ShopFaq[]>("/faqs");
}

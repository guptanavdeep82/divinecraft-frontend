import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { getBlogs, getCategories, getFaqs, getHome, type CatalogProduct, type HomeBanner, type HomeReview, type HomeVideo } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Poshaks for your Thakurji",
  description: "Shop handmade poshaks from Vrindavan. Mor Mukut Peela from ₹4,850, plus Nitya, Utsav, Heirloom and Jugal Jodi sets, stitched after you order.",
};

export default async function Page() {
  const [payload, blogs, faqs, categories] = await Promise.all([getHome(), getBlogs(), getFaqs(), getCategories()]);
  const home = payload
    ? {
        whatsapp: payload.settings.whatsapp || "918285003300",
        banners: payload.banners as HomeBanner[],
        tabs: payload.tabs.map((tab) => ({
          name: tab.name,
          products: tab.products as CatalogProduct[],
        })),
        reviews: (payload.reviews ?? []) as HomeReview[],
        videos: (payload.videos ?? []) as HomeVideo[],
        blogs: blogs ?? [],
        faqs: faqs ?? [],
        categories: categories ?? [],
      }
    : null;

  return <HomePage home={home} categories={categories ?? []} />;
}

import type { Metadata } from "next";
import { Catalog, type ShopFilters } from "@/components/Catalog";
import { Screen } from "@/components/Screen";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description: "Nitya Seva, Utsav, Heirloom and Jugal Jodi poshaks, made to order for Laddu Gopal.",
};

export default async function Page({ searchParams }: { searchParams: Promise<ShopFilters> }) {
  const active = await searchParams;
  const [products, all, categories] = await Promise.all([
    getProducts(active),
    getProducts(),
    getCategories(),
  ]);
  if (!products || !all) return <Screen name="collections" />;
  const categoryName = categories?.find((item) => item.slug === active.category)?.name;
  const title = categoryName || active.colour || active.deity || "Shop the collection";
  const colours = [...new Set(all.map((item) => item.colour).filter(Boolean))] as string[];
  const deities = [...new Set(all.map((item) => item.deity).filter(Boolean))] as string[];

  return (
    <Catalog
      products={products}
      categories={categories ?? []}
      colours={colours}
      deities={deities}
      active={active}
      title={title}
    />
  );
}

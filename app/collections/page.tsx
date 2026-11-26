import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { Screen } from "@/components/Screen";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description: "Nitya Seva, Utsav, Heirloom and Jugal Jodi poshaks, made to order for Laddu Gopal.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ colour?: string; category?: string }> }) {
  const { colour, category } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ colour, category }),
    getCategories(),
  ]);
  if (!products) return <Screen name="collections" />;
  const categoryName = categories?.find((item) => item.slug === category)?.name;
  return <Catalog products={products} colour={colour} category={categoryName} />;
}

import type { Metadata } from "next";
import { Screen } from "@/components/Screen";
import { WishlistView } from "@/components/WishlistView";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Designs saved for the next utsav.",
};

export default async function Page() {
  const products = await getProducts();
  if (!products) return <Screen name="wishlist" />;
  return <WishlistView products={products} />;
}

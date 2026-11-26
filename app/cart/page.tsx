import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { Screen } from "@/components/Screen";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review poshaks before checkout.",
};

export default async function Page() {
  const products = await getProducts();
  if (!products) return <Screen name="cart" />;
  return <CartView products={products} />;
}

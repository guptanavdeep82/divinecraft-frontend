import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";
import { Screen } from "@/components/Screen";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Pay for the poshaks in your cart.",
};

export default async function Page() {
  const products = await getProducts();
  if (!products) return <Screen name="checkout" />;
  return <CheckoutView products={products} />;
}

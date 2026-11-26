import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/ProductView";
import { Screen } from "@/components/Screen";
import { getProduct, getSettings } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Poshak" };
  return { title: product.name, description: product.description ?? undefined };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    if (slug === "mor-mukut-peela-poshak") return <Screen name="product" />;
    notFound();
  }
  const settings = await getSettings();
  return <ProductView product={product} whatsapp={settings?.whatsapp || "918285003300"} suggestions={product.suggestions ?? []} />;
}

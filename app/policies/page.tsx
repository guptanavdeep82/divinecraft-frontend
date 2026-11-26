import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { Screen } from "@/components/Screen";
import { getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Policies",
  description: "Made-to-order, remakes, payment and shipping.",
};

export default async function Page() {
  const page = await getPage("policies");
  if (!page) return <Screen name="policies" />;
  return <ContentPage page={page} />;
}

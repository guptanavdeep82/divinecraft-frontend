import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { Screen } from "@/components/Screen";
import { getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About us",
  description: "DivineKraft is a Vrindavan atelier stitching designer poshaks as seva.",
};

export default async function Page() {
  const page = await getPage("about");
  if (!page) return <Screen name="about" />;
  return <ContentPage page={page} />;
}

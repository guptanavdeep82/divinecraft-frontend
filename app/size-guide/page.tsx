import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { Screen } from "@/components/Screen";
import { getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Size guide",
  description: "Find your Thakurji’s size, or send a photo for a free check.",
};

export default async function Page() {
  const page = await getPage("size-guide");
  if (!page) return <Screen name="size-guide" />;
  return <ContentPage page={page} />;
}

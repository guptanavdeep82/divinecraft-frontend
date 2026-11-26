import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Screen } from "@/components/Screen";
import { getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Custom design",
  description: "Plan a poshak with a designer. Nothing is charged until you approve the quote.",
};

export default async function Page() {
  const page = await getPage("custom");
  if (!page) return <Screen name="custom" />;
  return (
    <ContentPage page={page}>
      <EnquiryForm intent="Custom design brief" />
    </ContentPage>
  );
}

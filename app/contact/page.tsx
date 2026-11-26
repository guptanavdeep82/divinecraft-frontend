import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Screen } from "@/components/Screen";
import { getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Vrindavan atelier.",
};

export default async function Page() {
  const page = await getPage("contact");
  if (!page) return <Screen name="contact" />;
  return (
    <ContentPage page={page}>
      <EnquiryForm intent="Contact" />
    </ContentPage>
  );
}

import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";
import { FaqList } from "@/components/FaqList";
import { Screen } from "@/components/Screen";
import { getFaqs, getPage } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Ordering, sizing, embroidery, festivals and delivery.",
};

export default async function Page() {
  const [page, faqs] = await Promise.all([getPage("faq"), getFaqs()]);
  if (!page || !faqs) return <Screen name="faq" />;
  return (
    <ContentPage page={page}>
      <FaqList faqs={faqs} />
    </ContentPage>
  );
}

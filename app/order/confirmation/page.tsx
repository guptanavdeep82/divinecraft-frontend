import type { Metadata } from "next";
import { ConfirmationView } from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: "Order confirmation",
  description: "Your DivineKraft order receipt.",
};

export default function Page() {
  return <ConfirmationView />;
}

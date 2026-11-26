import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";

export const metadata: Metadata = {
  title: "My account",
  description: "Your DivineKraft orders and tracking.",
};

export default function Page() {
  return <AccountPanel />;
}

import type { Metadata } from "next";
import { SignForm } from "@/components/SignForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to see your DivineKraft orders.",
};

export default function Page() {
  return <SignForm mode="login" />;
}

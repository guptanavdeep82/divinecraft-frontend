import type { Metadata } from "next";
import { SignForm } from "@/components/SignForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Register to keep your DivineKraft orders and tracking in one place.",
};

export default function Page() {
  return <SignForm mode="register" />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrder } from "@/components/TrackOrder";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Follow a DivineKraft parcel with the order number and phone.",
};

export default function Page() {
  return (
    <Suspense fallback={<main className="dk-panel"><p>Opening tracking…</p></main>}>
      <TrackOrder />
    </Suspense>
  );
}

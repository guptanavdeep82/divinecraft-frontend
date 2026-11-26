"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Receipt = { order_number: string; amount: string; description?: string };

export function ConfirmationView() {
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("dk-receipt");
    if (!raw) return;
    try {
      setReceipt(JSON.parse(raw) as Receipt);
    } catch {
      setReceipt(null);
    }
  }, []);

  return (
    <main className="dk-story">
      <p>Order</p>
      <h1>{receipt ? "Thank you" : "No recent order"}</h1>
      {receipt ? (
        <>
          <p>Payment received for {receipt.order_number} · {receipt.amount}.</p>
          {receipt.description ? <p>{receipt.description}</p> : null}
          <p>A designer will confirm the size on WhatsApp.</p>
          <Link className="dk-btn" href={`/track?order=${receipt.order_number}`}>Track this order</Link>
        </>
      ) : (
        <p>When a payment finishes, the receipt shows here. <Link href="/track">Track an older order</Link></p>
      )}
    </main>
  );
}

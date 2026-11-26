"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { readCart, writeCart } from "@/lib/cart";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutView({ products }: { products: CatalogProduct[] }) {
  const [lines, setLines] = useState<{ slug: string; qty: number; product: CatalogProduct }[]>([]);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState<{ order_number: string; amount: string } | null>(null);

  useEffect(() => {
    const rows = readCart()
      .map((line) => {
        const product = products.find((item) => item.slug === line.slug);
        return product ? { ...line, product } : null;
      })
      .filter((row): row is { slug: string; qty: number; product: CatalogProduct } => Boolean(row));
    setLines(rows);
    const token = localStorage.getItem("dk-token");
    if (!token) return;
    fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.json() : null))
      .then((me) => {
        if (!me) return;
        const form = document.querySelector<HTMLFormElement>(".dk-brief");
        if (!form) return;
        const name = form.elements.namedItem("name");
        const phone = form.elements.namedItem("phone");
        const email = form.elements.namedItem("email");
        if (name instanceof HTMLInputElement && !name.value) name.value = me.name || "";
        if (phone instanceof HTMLInputElement && !phone.value) phone.value = me.phone || "";
        if (email instanceof HTMLInputElement && !email.value) email.value = me.email || "";
      })
      .catch(() => undefined);
  }, [products]);

  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPaying(true);
    setError("");
    const token = localStorage.getItem("dk-token");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        items: lines.map((line) => ({ slug: line.slug, qty: line.qty })),
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        address: form.get("address"),
        city: form.get("city"),
        state: form.get("state"),
        pincode: form.get("pincode"),
        message: form.get("message"),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setPaying(false);
      setError(payload.message || "We could not start the payment.");
      return;
    }
    const ready = await loadRazorpay();
    if (!ready || !window.Razorpay) {
      setPaying(false);
      setError("Razorpay could not load. Please try again.");
      return;
    }
    const checkout = new window.Razorpay({
      key: payload.key_id,
      amount: payload.amount_paise,
      currency: payload.currency,
      name: payload.name,
      description: payload.description,
      order_id: payload.razorpay_order_id,
      prefill: { name: payload.customer_name, contact: payload.phone },
      theme: { color: "#7A1E2C" },
      handler: async (result: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
        const verified = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_number: payload.order_number,
            razorpay_order_id: result.razorpay_order_id,
            razorpay_payment_id: result.razorpay_payment_id,
            razorpay_signature: result.razorpay_signature,
          }),
        });
        const confirmed = await verified.json().catch(() => ({}));
        setPaying(false);
        if (!verified.ok) {
          setError(confirmed.message || "Payment could not be verified.");
          return;
        }
        writeCart([]);
        const receipt = { order_number: confirmed.order_number, amount: confirmed.amount, description: payload.description };
        sessionStorage.setItem("dk-receipt", JSON.stringify(receipt));
        setReceipt(receipt);
      },
      modal: { ondismiss: () => setPaying(false) },
    });
    checkout.open();
  }

  if (lines.length === 0 && !receipt) {
    return (
      <main className="dk-story">
        <h1>Checkout</h1>
        <p>The cart is empty. <Link href="/collections">Shop the collection</Link></p>
      </main>
    );
  }

  return (
    <main className="dk-story">
      <p>Checkout</p>
      <h1>{receipt ? "Payment received" : `Pay ₹${total.toLocaleString("en-IN")}`}</h1>
      {receipt ? (
        <p className="dk-buy-note">
          {receipt.order_number} · {receipt.amount}. A designer will confirm the size on WhatsApp.{" "}
          <Link href={`/order/confirmation`}>View confirmation</Link>
        </p>
      ) : (
        <>
          <ul className="dk-checkout-lines">
            {lines.map((line) => (
              <li key={line.slug}>{line.product.name} × {line.qty}</li>
            ))}
          </ul>
          <form className="dk-brief" onSubmit={submit}>
            <label>Your name <input name="name" required /></label>
            <label>WhatsApp number <input name="phone" required placeholder="10-digit mobile" /></label>
            <label>Email, optional <input name="email" type="email" /></label>
            <label>Delivery address <input name="address" required placeholder="House, street, area" /></label>
            <label>City <input name="city" required /></label>
            <label>State <input name="state" required /></label>
            <label>Pincode <input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6 digits" /></label>
            <label>Note <textarea name="message" rows={3} placeholder="Size, colour, or a question" /></label>
            {error ? <p className="dk-buy-note">{error}</p> : null}
            <button className="dk-btn" type="submit" disabled={paying}>{paying ? "Opening Razorpay…" : `Pay ₹${total.toLocaleString("en-IN")}`}</button>
          </form>
        </>
      )}
    </main>
  );
}

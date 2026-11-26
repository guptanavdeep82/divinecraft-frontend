"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { WishlistButton } from "@/components/WishlistButton";
import { addToCart } from "@/lib/cart";

type Receipt = { order_number: string; amount: string };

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

export function ProductView({ product, whatsapp, suggestions = [] }: { product: CatalogProduct; whatsapp: string; suggestions?: CatalogProduct[] }) {
  const [choice, setChoice] = useState<"no" | "yes">("no");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("dk-token");
    if (!token) return;
    fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.json() : null))
      .then((user: { name?: string; phone?: string; email?: string } | null) => {
        const form = formRef.current;
        if (!user || !form) return;
        const fill = (name: string, value?: string) => {
          const field = form.elements.namedItem(name);
          if (field instanceof HTMLInputElement && value && !field.value) field.value = value;
        };
        fill("name", user.name);
        fill("phone", user.phone);
        fill("email", user.email);
      })
      .catch(() => undefined);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPaying(true);
    const form = new FormData(event.currentTarget);
    const token = localStorage.getItem("dk-token");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        address: form.get("address"),
        city: form.get("city"),
        state: form.get("state"),
        pincode: form.get("pincode"),
        message: form.get("message"),
        product_slug: product.slug,
        personalise: choice === "yes",
        embroidery_name: choice === "yes" ? form.get("embroidery_name") : "",
        script: choice === "yes" ? form.get("script") : "",
        zari: choice === "yes" ? form.get("zari") : "",
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setPaying(false);
      setError(payload.message || "We could not start the payment. Please try WhatsApp.");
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
        const receipt = { order_number: confirmed.order_number, amount: confirmed.amount, description: product.name };
        sessionStorage.setItem("dk-receipt", JSON.stringify(receipt));
        setReceipt(receipt);
      },
      modal: { ondismiss: () => setPaying(false) },
    });
    checkout.open();
  }

  return (
    <main className="dk-buy">
      <section>
        <img src={product.image} alt={product.name} />
        <div className="dk-buy-copy">
          {product.badge ? <i style={{ background: product.badge_color }}>{product.badge}</i> : null}
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <span>{product.tier}</span>
          {product.eta ? <em>Arrives by {product.eta}</em> : null}
          <strong>{product.price_label}</strong>
          <p>Would you like to personalise this poshak?</p>
          <div className="dk-buy-choice">
            <button type="button" aria-pressed={choice === "yes"} onClick={() => setChoice("yes")}>Yes, personalise it.</button>
            <button type="button" aria-pressed={choice === "no"} onClick={() => setChoice("no")}>No, continue without personalisation.</button>
          </div>
        </div>
        {receipt ? (
          <p className="dk-buy-note dk-buy-rest">
            Payment received for {receipt.order_number} · {receipt.amount}. A designer will confirm the size on WhatsApp.{" "}
            <Link href="/order/confirmation">View confirmation</Link>
          </p>
        ) : (
          <form ref={formRef} className="dk-buy-rest" onSubmit={submit}>
            {choice === "yes" ? (
              <div className="dk-buy-fields">
                <label>Name to embroider, optional <input name="embroidery_name" placeholder="Lalla" /></label>
                <label>Script
                  <select name="script" defaultValue="Devanagari">
                    <option>Devanagari</option>
                    <option>English</option>
                  </select>
                </label>
                <label>Embroidery
                  <select name="zari" defaultValue="Gold Zari">
                    <option>Gold Zari</option>
                    <option>Silver Zari</option>
                  </select>
                </label>
              </div>
            ) : null}
            <label>Your name <input name="name" required /></label>
            <label>WhatsApp number <input name="phone" required placeholder="10-digit mobile" /></label>
            <label className="is-wide">Email, optional <input name="email" type="email" /></label>
            <label className="is-wide">Delivery address <input name="address" required placeholder="House, street, area" /></label>
            <div className="dk-buy-grid">
              <label>City <input name="city" required /></label>
              <label>State <input name="state" required /></label>
              <label>Pincode <input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6 digits" /></label>
            </div>
            <label className="is-wide">Note <textarea name="message" rows={3} placeholder="Size, colour, or a question" /></label>
            {error ? <p className="dk-buy-note is-wide">{error}</p> : null}
            <div className="dk-buy-actions">
              <button className="dk-btn" type="submit" disabled={paying}>{paying ? "Opening Razorpay…" : `Pay ${product.price_label}`}</button>
              <button className="dk-btn dk-btn-ghost" type="button" onClick={() => addToCart(product.slug)}>Add to cart</button>
              <a className="dk-v5-wa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp a designer</a>
              <WishlistButton slug={product.slug} />
            </div>
            <p className="dk-buy-hint">No account needed to save or to pay. Sign in only to see your past orders.</p>
          </form>
        )}
      </section>
      {suggestions.length ? (
        <section className="dk-suggest">
          <h2>You may also like</h2>
          <div>
            {suggestions.map((item) => (
              <article key={item.slug}>
                <Link href={`/product/${item.slug}`}>
                  <img src={item.image} alt={item.name} />
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`}>{item.name}</Link>
                  <span>{item.tier}</span>
                  <strong>{item.price_label}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

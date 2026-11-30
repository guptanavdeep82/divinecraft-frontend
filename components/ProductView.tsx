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

const SWATCHES: Record<string, string> = {
  Peela: "#F2C81B",
  "Peacock blue": "#123F6B",
  "Rani pink": "#C2185B",
  Ivory: "#F3EEE4",
  "Tota green": "#2E8B57",
  Kesari: "#E07B22",
  Firozi: "#2AA9C9",
  Maroon: "#7A1E2C",
};

export function ProductView({ product, whatsapp, suggestions = [] }: { product: CatalogProduct; whatsapp: string; suggestions?: CatalogProduct[] }) {
  const images = [product.image, ...(product.gallery ?? [])].filter(Boolean);
  const sizes = product.sizes?.length ? product.sizes : ["0", "1", "2", "3", "4", "5", "6"];
  const swatches = product.swatches?.length
    ? product.swatches
    : product.colour
      ? [{ name: product.colour, hex: SWATCHES[product.colour] || product.badge_color || "#7A1E2C" }]
      : [];
  const [choice, setChoice] = useState<"no" | "yes">("no");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState(sizes[0] ?? "");
  const [colour, setColour] = useState(swatches[0]?.name ?? product.colour ?? "");
  const [zoom, setZoom] = useState<{ left: number; top: number; size: string; pos: string } | null>(null);
  const [drawer, setDrawer] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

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
        message: [form.get("message"), size ? `Size ${size}` : "", colour ? `Colour ${colour}` : ""].filter(Boolean).join("\n"),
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

  const activeImage = images[photo] || product.image;
  const stars = "★".repeat(Math.round(product.rating || 0));

  function onMove(clientX: number, clientY: number) {
    const frame = frameRef.current;
    const img = frame?.querySelector("img");
    if (!frame || !img) return;
    const box = img.getBoundingClientRect();
    const naturalW = img.naturalWidth || box.width;
    const naturalH = img.naturalHeight || box.height;
    const scale = Math.min(box.width / naturalW, box.height / naturalH);
    const width = naturalW * scale;
    const height = naturalH * scale;
    const left = box.left + (box.width - width) / 2;
    const top = box.top + (box.height - height) / 2;
    const rx = (clientX - left) / width;
    const ry = (clientY - top) / height;
    if (rx < 0 || ry < 0 || rx > 1 || ry > 1) {
      setZoom(null);
      return;
    }
    const lens = 168;
    const factor = 2.6;
    const host = frame.getBoundingClientRect();
    setZoom({
      left: clientX - host.left - lens / 2,
      top: clientY - host.top - lens / 2,
      size: `${width * factor}px ${height * factor}px`,
      pos: `${-(rx * width * factor - lens / 2)}px ${-(ry * height * factor - lens / 2)}px`,
    });
  }

  return (
    <main className="dk-buy">
      <section className="dk-product">
        <div className="dk-gallery">
          <div className="dk-thumbs">
            {images.map((src, index) => (
              <button key={src} type="button" className={index === photo ? "is-on" : undefined} onClick={() => setPhoto(index)}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
          <div
            className="dk-stage"
            ref={frameRef}
            onMouseMove={(event) => onMove(event.clientX, event.clientY)}
            onMouseLeave={() => setZoom(null)}
            onTouchMove={(event) => {
              const touch = event.touches[0];
              if (touch) onMove(touch.clientX, touch.clientY);
            }}
            onTouchEnd={() => setZoom(null)}
          >
            <img src={activeImage} alt={product.name} />
            {zoom ? (
              <div
                className="dk-lens"
                style={{
                  left: zoom.left,
                  top: zoom.top,
                  backgroundImage: `url(${activeImage})`,
                  backgroundSize: zoom.size,
                  backgroundPosition: zoom.pos,
                }}
              />
            ) : null}
          </div>
        </div>
        <div className="dk-buy-copy">
          {product.badge ? <i style={{ background: product.badge_color }}>{product.badge}</i> : null}
          <h1>{product.name}</h1>
          {product.rating ? <p className="dk-stars">{stars} <span>{product.rating.toFixed(1)}{product.review_count ? ` · ${product.review_count} reviews` : ""}</span></p> : null}
          <p>{product.description}</p>
          <span>{[product.tier, product.deity, product.category].filter(Boolean).join(" · ")}</span>
          <strong>{product.price_label}</strong>
          {swatches.length ? (
            <div className="dk-swatches">
              <b>Colour · {colour}</b>
              <div>
                {swatches.map((swatch) => (
                  <button key={swatch.name} type="button" aria-label={swatch.name} className={colour === swatch.name ? "is-on" : undefined} style={{ background: swatch.hex }} onClick={() => setColour(swatch.name)} />
                ))}
              </div>
            </div>
          ) : null}
          <div className="dk-sizes">
            <b>Size</b>
            <div>
              {sizes.map((item) => (
                <button key={item} type="button" className={size === item ? "is-on" : undefined} onClick={() => setSize(item)}>{item}</button>
              ))}
            </div>
          </div>
          {product.video ? (
            <video className="dk-product-video" src={product.video} poster={product.image} controls playsInline />
          ) : null}
          <div className="dk-buy-actions">
            <button className="dk-btn" type="button" onClick={() => setDrawer(true)}>Personalise & order</button>
            <button className="dk-btn dk-btn-ghost" type="button" onClick={() => addToCart(product.slug)}>Add to cart</button>
            <WishlistButton slug={product.slug} />
          </div>
          <ul className="dk-assure">
            <li>Stitched after you order, to size {size || "you send"}.</li>
            <li>His name can be embroidered free, or left off.</li>
            <li>A designer confirms the inches on WhatsApp.</li>
          </ul>
        </div>
      </section>
      {drawer ? (
        <div className="dk-drawer-root">
          <button type="button" className="dk-sheet-backdrop" aria-label="Close order form" onClick={() => setDrawer(false)} />
          <aside className="dk-drawer" role="dialog" aria-modal="true" aria-label="Order this poshak">
            <div className="dk-sheet-head">
              <div>
                <strong>{product.name}</strong>
                <span>{product.price_label} · size {size}{colour ? ` · ${colour}` : ""}</span>
              </div>
              <button type="button" className="dk-sheet-close" aria-label="Close" onClick={() => setDrawer(false)}>×</button>
            </div>
            {receipt ? (
              <p className="dk-buy-note">
                Payment received for {receipt.order_number} · {receipt.amount}.{" "}
                <Link href="/order/confirmation">View confirmation</Link>
              </p>
            ) : (
              <form ref={formRef} className="dk-drawer-form" onSubmit={submit}>
                <p>Would you like to personalise this poshak?</p>
                <div className="dk-buy-choice">
                  <button type="button" aria-pressed={choice === "yes"} onClick={() => setChoice("yes")}>Yes</button>
                  <button type="button" aria-pressed={choice === "no"} onClick={() => setChoice("no")}>No</button>
                </div>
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
                <label>Email, optional <input name="email" type="email" /></label>
                <label>Delivery address <input name="address" required placeholder="House, street, area" /></label>
                <label>City <input name="city" required /></label>
                <label>State <input name="state" required /></label>
                <label>Pincode <input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6 digits" /></label>
                <label>Note <textarea name="message" rows={3} placeholder="A question for the studio" /></label>
                {error ? <p className="dk-buy-note">{error}</p> : null}
                <button className="dk-btn" type="submit" disabled={paying}>{paying ? "Opening Razorpay…" : `Pay ${product.price_label}`}</button>
                <a className="dk-v5-wa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp a designer</a>
              </form>
            )}
          </aside>
        </div>
      ) : null}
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

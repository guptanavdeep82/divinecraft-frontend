"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { cartCount, CART_EVENT, readCart, setCartQty } from "@/lib/cart";

export function CartView({ products }: { products: CatalogProduct[] }) {
  const [lines, setLines] = useState<{ slug: string; qty: number }[]>([]);

  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const rows = lines
    .map((line) => {
      const product = products.find((item) => item.slug === line.slug);
      return product ? { ...line, product } : null;
    })
    .filter((row): row is { slug: string; qty: number; product: CatalogProduct } => Boolean(row));
  const total = rows.reduce((sum, row) => sum + row.product.price * row.qty, 0);

  return (
    <main className="dk-catalog">
      <header>
        <p>Your order</p>
        <h1>Cart{rows.length ? ` · ${cartCount(lines)}` : ""}</h1>
        <span>Each poshak is stitched after you pay.</span>
      </header>
      {rows.length === 0 ? (
        <p className="dk-catalog-empty">The cart is empty. <Link href="/collections">Shop the collection</Link></p>
      ) : (
        <>
          <div>
            {rows.map((row) => (
              <article key={row.slug}>
                <Link href={`/product/${row.slug}`}>
                  <img src={row.product.image} alt={row.product.name} />
                </Link>
                <div>
                  <Link href={`/product/${row.slug}`}>{row.product.name}</Link>
                  <span>{row.product.tier}</span>
                  <strong>₹{row.product.price.toLocaleString("en-IN")}</strong>
                  <div className="dk-qty">
                    <button type="button" onClick={() => setCartQty(row.slug, row.qty - 1)} aria-label="Fewer">−</button>
                    <span>{row.qty}</span>
                    <button type="button" onClick={() => setCartQty(row.slug, row.qty + 1)} aria-label="More">+</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="dk-cart-total">Total ₹{total.toLocaleString("en-IN")}</p>
          <Link className="dk-btn" href="/checkout">Checkout</Link>
        </>
      )}
    </main>
  );
}

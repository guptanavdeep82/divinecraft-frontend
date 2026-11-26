"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { readWishlist, toggleWishlist, WISH_EVENT } from "@/lib/wishlist";

export function WishlistView({ products }: { products: CatalogProduct[] }) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(readWishlist());
    sync();
    window.addEventListener(WISH_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WISH_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const saved = slugs.map((slug) => products.find((product) => product.slug === slug)).filter((product): product is CatalogProduct => Boolean(product));

  return (
    <main className="dk-catalog dk-wishes">
      <header>
        <p>Saved for Thakurji</p>
        <h1>Your wishlist{saved.length ? ` · ${saved.length}` : ""}</h1>
        <span>Saved on this device. Sign in only when you want to see past orders.</span>
      </header>
      {saved.length === 0 ? (
        <p className="dk-catalog-empty">
          Nothing saved yet. Open a poshak and tap Save. <Link href="/collections">Browse the collection</Link>
        </p>
      ) : (
        <div>
          {saved.map((product) => (
            <article key={product.slug}>
              <Link href={`/product/${product.slug}`}>
                <img src={product.image} alt={product.name} />
              </Link>
              <div>
                <Link href={`/product/${product.slug}`}>{product.name}</Link>
                <span>{product.tier}</span>
                <strong>{product.price_label}</strong>
                <button type="button" onClick={() => toggleWishlist(product.slug)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

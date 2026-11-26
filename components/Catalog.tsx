import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog";
import { WishlistButton } from "@/components/WishlistButton";

export function Catalog({ products, colour, category }: { products: CatalogProduct[]; colour?: string; category?: string }) {
  const title = category || colour || "Shop the collection";
  return (
    <main className="dk-catalog">
      <header>
        <p>The poshaks</p>
        <h1>{title}</h1>
        <span>{products.length} design{products.length === 1 ? "" : "s"}, stitched after you order.</span>
      </header>
      {products.length === 0 ? (
        <p className="dk-catalog-empty">Nothing in this selection yet. Browse the full collection.</p>
      ) : null}
      <div>
        {products.map((product) => (
          <article key={product.slug}>
            <WishlistButton slug={product.slug} compact />
            <Link href={`/product/${product.slug}`}>
              <img src={product.image} alt={product.name} />
              {product.badge ? <i style={{ background: product.badge_color }}>{product.badge}</i> : null}
            </Link>
            <div>
              <Link href={`/product/${product.slug}`}>{product.name}</Link>
              <span>{product.tier}</span>
              <strong>{product.price_label}</strong>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

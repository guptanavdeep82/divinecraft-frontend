import type { ReactNode } from "react";
import Link from "next/link";
import type { CatalogProduct, ShopCategory } from "@/lib/catalog";
import { WishlistButton } from "@/components/WishlistButton";

export type ShopFilters = {
  colour?: string;
  category?: string;
  deity?: string;
  size?: string;
  rating?: string;
  max?: string;
};

const SIZES = ["0", "1", "2", "3", "4", "5", "6"];
const PRICES = [
  ["3000", "Under ₹3,000"],
  ["5000", "Under ₹5,000"],
  ["8000", "Under ₹8,000"],
  ["15000", "Under ₹15,000"],
];
const RATINGS = [
  ["4", "4 stars & up"],
  ["4.5", "4.5 stars & up"],
  ["5", "5 stars"],
];

function hrefFor(current: ShopFilters, patch: ShopFilters, clear = false) {
  const next = clear ? patch : { ...current, ...patch };
  const params = new URLSearchParams();
  Object.entries(next).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `/collections?${query}` : "/collections";
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Catalog({
  products,
  categories,
  colours,
  deities,
  active,
  title,
}: {
  products: CatalogProduct[];
  categories: ShopCategory[];
  colours: string[];
  deities: string[];
  active: ShopFilters;
  title: string;
}) {
  return (
    <main className="dk-catalog dk-shop">
      <header>
        <p>The poshaks</p>
        <h1>{title}</h1>
        <span>{products.length} design{products.length === 1 ? "" : "s"}, stitched after you order.</span>
      </header>
      <div className="dk-shop-layout">
        <aside className="dk-filters" aria-label="Filters">
          <div className="dk-filters-head">
            <strong>Filters</strong>
            <Link href="/collections">Clear all</Link>
          </div>
          <Group title="Category">
            {categories.map((category) => (
              <Link key={category.slug} href={hrefFor(active, { category: category.slug })} className={active.category === category.slug ? "is-on" : undefined}>
                {category.name}
              </Link>
            ))}
          </Group>
          <Group title="Deity">
            {deities.map((deity) => (
              <Link key={deity} href={hrefFor(active, { deity })} className={active.deity === deity ? "is-on" : undefined}>{deity}</Link>
            ))}
          </Group>
          <Group title="Colour">
            {colours.map((colour) => (
              <Link key={colour} href={hrefFor(active, { colour })} className={active.colour === colour ? "is-on" : undefined}>{colour}</Link>
            ))}
          </Group>
          <Group title="Size">
            <div className="dk-filter-sizes">
              {SIZES.map((size) => (
                <Link key={size} href={hrefFor(active, { size })} className={active.size === size ? "is-on" : undefined}>{size}</Link>
              ))}
            </div>
          </Group>
          <Group title="Price">
            {PRICES.map(([max, label]) => (
              <Link key={max} href={hrefFor(active, { max })} className={active.max === max ? "is-on" : undefined}>{label}</Link>
            ))}
          </Group>
          <Group title="Rating">
            {RATINGS.map(([rating, label]) => (
              <Link key={rating} href={hrefFor(active, { rating })} className={active.rating === rating ? "is-on" : undefined}>{label}</Link>
            ))}
          </Group>
        </aside>
        <div>
          {products.length === 0 ? <p className="dk-catalog-empty">Nothing in this selection yet. Clear a filter or browse the full collection.</p> : null}
          <div className="dk-shop-grid">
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
                  {product.rating ? <em>{"★".repeat(Math.round(product.rating))} {product.rating.toFixed(1)}{product.review_count ? ` · ${product.review_count}` : ""}</em> : null}
                  <strong>{product.price_label}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

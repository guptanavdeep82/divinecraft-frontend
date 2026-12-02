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
    <section className="dk-filter-group">
      <h2>{title}</h2>
      <div className="dk-filter-options">{children}</div>
    </section>
  );
}

function FilterChoice({
  href,
  label,
  checked,
  type = "radio",
  swatch,
}: {
  href: string;
  label: string;
  checked: boolean;
  type?: "radio" | "check";
  swatch?: string;
}) {
  return (
    <Link href={href} className={`dk-filter-choice${checked ? " is-on" : ""}`} aria-checked={checked} role={type === "radio" ? "radio" : "checkbox"}>
      <span className={`dk-filter-mark is-${type}`} aria-hidden="true" />
      {swatch ? <i className="dk-filter-swatch" style={{ background: swatch }} aria-hidden="true" /> : null}
      <em>{label}</em>
    </Link>
  );
}

const COLOUR_HEX: Record<string, string> = {
  Peela: "#F2C81B",
  Kesari: "#E07B22",
  Ivory: "#F3EEE4",
  Maroon: "#7A1E2C",
  Firozi: "#2AA9C9",
  "Tota green": "#2E8B57",
  "Peacock blue": "#123F6B",
  "Rani pink": "#C2185B",
};

function toggle(active: ShopFilters, key: keyof ShopFilters, value: string) {
  return hrefFor(active, { [key]: active[key] === value ? undefined : value });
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
            <div role="radiogroup" aria-label="Category">
              {categories.map((category) => (
                <FilterChoice
                  key={category.slug}
                  href={toggle(active, "category", category.slug)}
                  label={category.name}
                  checked={active.category === category.slug}
                />
              ))}
            </div>
          </Group>
          <Group title="Deity">
            <div role="radiogroup" aria-label="Deity">
              {deities.map((deity) => (
                <FilterChoice key={deity} href={toggle(active, "deity", deity)} label={deity} checked={active.deity === deity} />
              ))}
            </div>
          </Group>
          <Group title="Colour">
            <div role="radiogroup" aria-label="Colour">
              {colours.map((colour) => (
                <FilterChoice
                  key={colour}
                  href={toggle(active, "colour", colour)}
                  label={colour}
                  checked={active.colour === colour}
                  swatch={COLOUR_HEX[colour]}
                />
              ))}
            </div>
          </Group>
          <Group title="Size">
            <div className="dk-filter-sizes" role="radiogroup" aria-label="Size">
              {SIZES.map((size) => (
                <Link key={size} href={toggle(active, "size", size)} className={active.size === size ? "is-on" : undefined} aria-checked={active.size === size} role="radio">
                  {size}
                </Link>
              ))}
            </div>
          </Group>
          <Group title="Price">
            <div role="radiogroup" aria-label="Price">
              {PRICES.map(([max, label]) => (
                <FilterChoice key={max} href={toggle(active, "max", max)} label={label} checked={active.max === max} />
              ))}
            </div>
          </Group>
          <Group title="Rating">
            <div role="radiogroup" aria-label="Rating">
              {RATINGS.map(([rating, label]) => (
                <FilterChoice key={rating} href={toggle(active, "rating", rating)} label={label} checked={active.rating === rating} type="check" />
              ))}
            </div>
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

import type { ReactNode } from "react";
import type { ShopPage } from "@/lib/catalog";

export function ContentPage({ page, children }: { page: ShopPage; children?: ReactNode }) {
  const blocks = page.body.split(/\n\n+/).map((block) => block.trim()).filter(Boolean);

  return (
    <main className="dk-story">
      {page.eyebrow ? <p>{page.eyebrow}</p> : null}
      <h1>{page.title}</h1>
      {page.summary ? <p>{page.summary}</p> : null}
      {blocks.map((block, index) => (
        block.startsWith("## ") ? <h2 key={index}>{block.slice(3)}</h2> : <p key={index}>{block}</p>
      ))}
      {children}
    </main>
  );
}

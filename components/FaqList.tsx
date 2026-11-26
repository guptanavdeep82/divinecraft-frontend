"use client";

import { useMemo, useState } from "react";
import type { ShopFaq } from "@/lib/catalog";

export function FaqList({ faqs }: { faqs: ShopFaq[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(q));
  }, [faqs, query]);

  return (
    <div className="dk-faqs">
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search: size, festival, refund…" aria-label="Search questions" />
      {shown.length === 0 ? <p>Nothing matches that yet.</p> : null}
      {shown.map((item) => (
        <details key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

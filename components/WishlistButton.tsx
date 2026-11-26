"use client";

import { useEffect, useState } from "react";
import { readWishlist, toggleWishlist, WISH_EVENT } from "@/lib/wishlist";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={filled ? "#7A1E2C" : "none"} stroke={filled ? "#7A1E2C" : "currentColor"} strokeWidth="1.7">
      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
    </svg>
  );
}

export function WishlistButton({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWishlist().includes(slug));
    sync();
    window.addEventListener(WISH_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WISH_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  return (
    <button
      type="button"
      className={compact ? "dk-wish dk-wish-compact" : "dk-wish"}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setSaved(toggleWishlist(slug));
      }}
    >
      <Heart filled={saved} />
      {compact ? null : saved ? "Saved" : "Save"}
    </button>
  );
}

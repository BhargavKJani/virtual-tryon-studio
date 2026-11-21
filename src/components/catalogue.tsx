"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/products";
import { ProductCard } from "./product-card";

type Sort = "featured" | "price-asc" | "price-desc";

export function Catalogue() {
  const [cat, setCat] = useState<Category | "all">("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = PRODUCTS.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (!query || `${p.name} ${p.description} ${p.styles.join(" ")} ${p.colorway}`.toLowerCase().includes(query)),
    );
    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [cat, sort, q]);

  return (
    <>
      <div className="glass sticky top-20 z-30 mt-6 flex flex-wrap items-center gap-3 rounded-2xl p-3">
        <div className="flex gap-1 rounded-full bg-white/5 p-1">
          {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              data-testid={`filter-${c.id}`}
              className={`rounded-full px-3 py-1.5 text-sm transition ${cat === c.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="flex flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-sm">
          <Search size={15} className="text-white/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search frames, hats, colours…" className="w-full bg-transparent outline-none placeholder:text-white/35" aria-label="Search products" />
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none"
          aria-label="Sort products"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low → high</option>
          <option value="price-desc">Price: high → low</option>
        </select>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
      {items.length === 0 && <p className="mt-10 text-center text-white/50">Nothing matches that search.</p>}
    </>
  );
}

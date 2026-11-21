"use client";

import Link from "next/link";
import { Plus, ScanFace } from "lucide-react";
import { formatPrice, type Product } from "@/lib/products";
import { useCart } from "./cart-provider";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart();
  return (
    <article
      className="glass group relative flex flex-col overflow-hidden rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 animate-fade-up"
      style={{ animationDelay: `${index * 50}ms` }}
      data-testid="product-card"
    >
      {product.badge && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-fuchsia-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-fuchsia-200 ring-1 ring-fuchsia-400/40">
          {product.badge}
        </span>
      )}
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-white/[0.06] to-transparent">
        <div className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 bg-[radial-gradient(circle_at_50%_60%,rgb(34_211_238/0.25),transparent_60%)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className={`relative transition-transform duration-500 group-hover:scale-110 ${product.category === "earrings" ? "h-28" : "w-4/5"}`}
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{product.name}</h3>
          <p className="text-xs text-white/50">{product.colorway}</p>
        </div>
        <span className="font-[family-name:var(--font-display)] text-sm text-cyan-300">{formatPrice(product.price)}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-white/60">{product.description}</p>
      <div className="mt-4 flex gap-2">
        <Link href={`/try-on?product=${product.id}`} className="btn btn-primary flex-1 !py-2 text-xs">
          <ScanFace size={15} /> Try on
        </Link>
        <button
          className="btn btn-ghost !py-2 text-xs"
          onClick={() => add(product.id)}
          aria-label={`Add ${product.name} to bag`}
        >
          <Plus size={15} /> Bag
        </button>
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "./cart-provider";
import { formatPrice, getProduct } from "@/lib/products";

export function CheckoutView() {
  const { lines, totals, dispatch } = useCart();
  const [order, setOrder] = useState<string | null>(null);

  if (order) {
    return (
      <div className="glass mx-auto mt-10 max-w-lg rounded-3xl p-8 text-center" data-testid="order-confirmed">
        <CheckCircle2 className="mx-auto mb-4 text-emerald-300" size={48} />
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">Order placed</h1>
        <p className="mt-2 text-white/60">
          Demo order <span className="font-mono text-cyan-300">{order}</span> confirmed. No payment was taken: this is a demo store.
        </p>
        <Link href="/try-on" className="btn btn-primary mt-6">Back to the mirror</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 font-[family-name:var(--font-display)] text-3xl font-bold">Checkout</h1>
      {lines.length === 0 ? (
        <div className="glass rounded-3xl p-8 text-center text-white/60">
          Your bag is empty. <Link href="/shop" className="text-cyan-300 underline">Browse the collection</Link>
        </div>
      ) : (
        <div className="glass rounded-3xl p-6">
          <ul className="divide-y divide-white/10">
            {lines.map((l) => {
              const p = getProduct(l.productId)!;
              return (
                <li key={l.productId} className="flex items-center gap-4 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-10 w-16 object-contain" />
                  <span className="flex-1">{p.name} × {l.qty}</span>
                  <span>{formatPrice(p.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm text-white/70">
            <p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></p>
            <p className="flex justify-between"><span>Shipping</span><span>{totals.shipping ? formatPrice(totals.shipping) : "Free"}</span></p>
            <p className="flex justify-between"><span>Tax</span><span>{formatPrice(totals.tax)}</span></p>
            <p className="flex justify-between pt-2 text-lg font-bold text-white"><span>Total</span><span>{formatPrice(totals.total)}</span></p>
          </div>
          <button
            className="btn btn-primary mt-6 w-full !py-3"
            data-testid="place-order"
            onClick={() => {
              setOrder(`NA-${Date.now().toString(36).toUpperCase()}`);
              dispatch({ type: "clear" });
            }}
          >
            Place demo order
          </button>
          <p className="mt-2 text-center text-xs text-white/40">Demo only: no payment details are collected.</p>
        </div>
      )}
    </div>
  );
}

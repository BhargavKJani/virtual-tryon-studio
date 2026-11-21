"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "./cart-provider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { formatPrice, getProduct } from "@/lib/products";

export function CartDrawer() {
  const { lines, totals, dispatch, open, setOpen, toast } = useCart();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        className={`glass fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col !rounded-none !bg-[#0b0918]/90 p-5 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
        aria-label="Shopping bag"
        aria-hidden={!open}
        data-testid="cart-drawer"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">Your bag</h2>
          <button className="btn btn-ghost !p-2" onClick={() => setOpen(false)} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-white/60">
            <p>Your bag is empty.</p>
            <Link href="/try-on" className="btn btn-primary" onClick={() => setOpen(false)}>
              Try something on
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 rounded-xl bg-white/5 p-3 text-xs text-white/70">
              {remaining > 0 ? (
                <>Add {formatPrice(remaining)} more for free shipping.</>
              ) : (
                <>You unlocked free shipping ✨</>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 transition-all"
                  style={{ width: `${Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                />
              </div>
            </div>
            <ul className="flex-1 space-y-3 overflow-y-auto pr-1">
              {lines.map((l) => {
                const p = getProduct(l.productId)!;
                return (
                  <li key={l.productId} className="flex gap-3 rounded-xl bg-white/5 p-3" data-testid="cart-line">
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-black/40 p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2 text-sm font-semibold">
                        <span>{p.name}</span>
                        <span>{formatPrice(p.price * l.qty)}</span>
                      </div>
                      <span className="text-xs text-white/50">{p.colorway}</span>
                      <div className="mt-auto flex items-center gap-2">
                        <button className="btn btn-ghost !p-1" aria-label="Decrease" onClick={() => dispatch({ type: "setQty", productId: p.id, qty: l.qty - 1 })}>
                          <Minus size={14} />
                        </button>
                        <span className="w-5 text-center text-sm">{l.qty}</span>
                        <button className="btn btn-ghost !p-1" aria-label="Increase" onClick={() => dispatch({ type: "setQty", productId: p.id, qty: l.qty + 1 })}>
                          <Plus size={14} />
                        </button>
                        <button className="ml-auto text-white/40 hover:text-pink-400" aria-label={`Remove ${p.name}`} onClick={() => dispatch({ type: "remove", productId: p.id })}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm">
              <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
              <Row label="Shipping" value={totals.shipping ? formatPrice(totals.shipping) : "Free"} />
              <Row label="Tax (8%)" value={formatPrice(totals.tax)} />
              <Row label="Total" value={formatPrice(totals.total)} strong />
            </dl>
            <Link href="/checkout" className="btn btn-primary mt-4 w-full" onClick={() => setOpen(false)} data-testid="checkout-link">
              Checkout
            </Link>
          </>
        )}
      </aside>

      <div
        role="status"
        aria-live="polite"
        className={`glass fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full px-5 py-2.5 text-sm transition-all ${toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      >
        {toast}
      </div>
    </>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "pt-1 text-base font-bold" : "text-white/70"}`}>
      <dt>{label}</dt>
      <dd data-testid={strong ? "cart-total" : undefined}>{value}</dd>
    </div>
  );
}

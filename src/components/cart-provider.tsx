"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { cartReducer, cartTotals, type CartAction, type CartLine } from "@/lib/cart";

const STORAGE_KEY = "vto-cart-v1";

interface CartContextValue {
  lines: CartLine[];
  totals: ReturnType<typeof cartTotals>;
  dispatch: (a: CartAction) => void;
  add: (productId: string) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  toast: string | null;
  notify: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, []);
  const hydrated = useRef(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", lines: JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  }, []);

  const add = useCallback(
    (productId: string) => {
      dispatch({ type: "add", productId });
      notify("Added to bag");
    },
    [notify],
  );

  const value = useMemo(
    () => ({ lines, totals: cartTotals(lines), dispatch, add, open, setOpen, toast, notify }),
    [lines, add, open, toast, notify],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

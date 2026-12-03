import { getProduct } from "./products";

export interface CartLine {
  productId: string;
  qty: number;
}

export type CartAction =
  | { type: "add"; productId: string; qty?: number }
  | { type: "remove"; productId: string }
  | { type: "setQty"; productId: string; qty: number }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

export const MAX_QTY = 10;
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 79;
/** Indian prices are GST-inclusive (MRP), so no tax is added at checkout. */
export const TAX_RATE = 0;

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      if (!getProduct(action.productId)) return state;
      const qty = action.qty ?? 1;
      const existing = state.find((l) => l.productId === action.productId);
      if (existing) {
        return state.map((l) =>
          l.productId === action.productId ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
        );
      }
      return [...state, { productId: action.productId, qty: Math.min(MAX_QTY, qty) }];
    }
    case "remove":
      return state.filter((l) => l.productId !== action.productId);
    case "setQty": {
      if (action.qty <= 0) return state.filter((l) => l.productId !== action.productId);
      const qty = Math.min(MAX_QTY, Math.floor(action.qty));
      return state.map((l) => (l.productId === action.productId ? { ...l, qty } : l));
    }
    case "clear":
      return [];
    case "hydrate":
      return action.lines.filter((l) => getProduct(l.productId) && l.qty > 0);
  }
}

export function cartTotals(lines: CartLine[]) {
  const subtotal = round2(
    lines.reduce((sum, l) => sum + (getProduct(l.productId)?.price ?? 0) * l.qty, 0),
  );
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = round2(subtotal * TAX_RATE);
  const total = round2(subtotal + shipping + tax);
  return { subtotal, shipping, tax, total, count };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

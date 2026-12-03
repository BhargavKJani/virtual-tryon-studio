import { describe, expect, it } from "vitest";
import { MAX_QTY, SHIPPING_FEE, cartReducer, cartTotals } from "@/lib/cart";
import { PRODUCTS, formatPrice, getProduct, productsByCategory } from "@/lib/products";
import {
  TIERS,
  annualPrice,
  buildEmbedSnippet,
  buildShopifyLiquid,
  estimateRoi,
  normalizeShopId,
  tierPrice,
} from "@/lib/brands";
import { existsSync } from "node:fs";
import { join } from "node:path";

describe("catalogue", () => {
  it("has unique ids and existing art for every product", () => {
    const ids = PRODUCTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PRODUCTS) {
      expect(existsSync(join(process.cwd(), "public", p.image))).toBe(true);
      expect(p.price).toBeGreaterThan(0);
    }
  });

  it("filters by category", () => {
    expect(productsByCategory("all")).toHaveLength(PRODUCTS.length);
    expect(productsByCategory("hats").every((p) => p.category === "hats")).toBe(true);
    expect(getProduct("nope")).toBeUndefined();
  });

  it("formats prices", () => {
    expect(formatPrice(1499)).toBe("₹1,499");
    expect(formatPrice(125000)).toBe("₹1,25,000");
  });
});

describe("cart", () => {
  it("adds, merges and caps quantities", () => {
    let s = cartReducer([], { type: "add", productId: "halo-round" });
    s = cartReducer(s, { type: "add", productId: "halo-round", qty: 2 });
    expect(s).toEqual([{ productId: "halo-round", qty: 3 }]);
    s = cartReducer(s, { type: "add", productId: "halo-round", qty: 50 });
    expect(s[0].qty).toBe(MAX_QTY);
  });

  it("ignores unknown products", () => {
    expect(cartReducer([], { type: "add", productId: "ghost" })).toEqual([]);
  });

  it("setQty to 0 removes the line; remove and clear work", () => {
    let s = cartReducer([], { type: "add", productId: "orbit-beanie" });
    s = cartReducer(s, { type: "add", productId: "quasar-studs" });
    s = cartReducer(s, { type: "setQty", productId: "orbit-beanie", qty: 0 });
    expect(s.map((l) => l.productId)).toEqual(["quasar-studs"]);
    s = cartReducer(s, { type: "remove", productId: "quasar-studs" });
    expect(s).toEqual([]);
    expect(cartReducer([{ productId: "halo-round", qty: 1 }], { type: "clear" })).toEqual([]);
  });

  it("hydrate drops invalid lines", () => {
    const s = cartReducer([], {
      type: "hydrate",
      lines: [
        { productId: "halo-round", qty: 2 },
        { productId: "unknown", qty: 1 },
        { productId: "vector-cap", qty: 0 },
      ],
    });
    expect(s).toEqual([{ productId: "halo-round", qty: 2 }]);
  });

  it("computes totals with shipping threshold and tax", () => {
    expect(cartTotals([])).toMatchObject({ subtotal: 0, shipping: 0, total: 0, count: 0 });
    const small = cartTotals([{ productId: "quasar-studs", qty: 1 }]); // ₹499
    expect(small.shipping).toBe(SHIPPING_FEE);
    expect(small.tax).toBe(0); // GST-inclusive prices
    expect(small.total).toBe(499 + SHIPPING_FEE);
    const big = cartTotals([{ productId: "synth-visor", qty: 1 }]); // ₹2,199
    expect(big.shipping).toBe(0);
    expect(big.count).toBe(1);
  });
});

describe("brands", () => {
  it("annual pricing gives two months free", () => {
    expect(annualPrice(2999)).toBe(29990);
    const growth = TIERS.find((t) => t.id === "growth")!;
    expect(tierPrice(growth, "monthly")).toBe("₹9,999");
    expect(tierPrice(growth, "annual")).toBe("₹8,333");
    expect(tierPrice(TIERS.find((t) => t.id === "enterprise")!, "annual")).toBe("Custom");
  });

  it("normalizes shop ids", () => {
    expect(normalizeShopId("  My Cool Store!! ")).toBe("my-cool-store");
    expect(normalizeShopId("***")).toBe("your-store");
  });

  it("builds a script snippet with sanitized values", () => {
    const s = buildEmbedSnippet({
      shopId: "Aurora Eyewear",
      categories: ["glasses"],
      accent: "javascript:alert(1)",
      position: "bottom-left",
      origin: "https://example.test",
    });
    expect(s).toContain('src="https://example.test/widget.js"');
    expect(s).toContain('data-shop="aurora-eyewear"');
    expect(s).toContain('data-categories="glasses"');
    expect(s).toContain('data-accent="#22d3ee"');
    expect(s).toContain('data-position="bottom-left"');
  });

  it("builds a Shopify liquid snippet", () => {
    const s = buildShopifyLiquid({ shopId: "aurora", categories: [], accent: "#fff000", position: "bottom-right" });
    expect(s).toContain("{{ product.handle }}");
    expect(s).toContain('data-vto-shop="aurora"');
  });

  it("estimates ROI", () => {
    const r = estimateRoi({ monthlyVisitors: 10000, conversionRate: 2, averageOrderValue: 100 });
    expect(r.baseRevenue).toBe(20000);
    expect(r.extraOrders).toBe(50);
    expect(r.extraRevenue).toBe(5000 + 800);
    expect(estimateRoi({ monthlyVisitors: -5, conversionRate: 2, averageOrderValue: 100 }).baseRevenue).toBe(0);
  });
});

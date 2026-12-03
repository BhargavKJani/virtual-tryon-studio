export interface Tier {
  id: "starter" | "growth" | "enterprise";
  name: string;
  monthly: number | null;
  tryOns: string;
  highlight?: boolean;
  features: string[];
  cta: string;
}

export const TIERS: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    monthly: 2999,
    tryOns: "5,000 try-ons / mo",
    features: [
      "Embeddable widget + Shopify app",
      "Up to 50 SKUs",
      "Glasses, hats & earrings",
      "Snapshot & share",
      "Email support",
    ],
    cta: "Start 14-day trial",
  },
  {
    id: "growth",
    name: "Growth",
    monthly: 9999,
    tryOns: "50,000 try-ons / mo",
    highlight: true,
    features: [
      "Everything in Starter",
      "Unlimited SKUs",
      "AI stylist chat on your catalogue",
      "Conversion analytics dashboard",
      "Remove “Powered by” badge",
      "Priority support",
    ],
    cta: "Start 14-day trial",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: null,
    tryOns: "Unlimited try-ons",
    features: [
      "Everything in Growth",
      "Custom 3D / AR asset pipeline",
      "SSO, SLA & dedicated CSM",
      "Headless SDK & on-prem models",
      "Volume pricing",
    ],
    cta: "Talk to sales",
  },
];

/** Annual billing: 2 months free. */
export function annualPrice(monthly: number): number {
  return monthly * 10;
}

export function tierPrice(tier: Tier, billing: "monthly" | "annual"): string {
  if (tier.monthly === null) return "Custom";
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  return billing === "monthly" ? inr(tier.monthly) : inr(Math.round(annualPrice(tier.monthly) / 12));
}

export interface RoiInput {
  monthlyVisitors: number;
  conversionRate: number; // percent, e.g. 2.1
  averageOrderValue: number;
  /** Relative conversion lift from try-on, e.g. 0.25 = +25%. */
  lift?: number;
  /** Relative return-rate reduction applied to revenue, e.g. 0.05. */
  returnSavings?: number;
}

export function estimateRoi({
  monthlyVisitors,
  conversionRate,
  averageOrderValue,
  lift = 0.25,
  returnSavings = 0.04,
}: RoiInput) {
  const visitors = Math.max(0, monthlyVisitors);
  const cr = Math.max(0, conversionRate) / 100;
  const aov = Math.max(0, averageOrderValue);
  const baseRevenue = visitors * cr * aov;
  const extraOrders = visitors * cr * lift;
  const extraRevenue = extraOrders * aov + baseRevenue * returnSavings;
  return {
    baseRevenue: Math.round(baseRevenue),
    extraOrders: Math.round(extraOrders),
    extraRevenue: Math.round(extraRevenue),
  };
}

export interface EmbedOptions {
  shopId: string;
  categories: string[];
  accent: string;
  position: "bottom-right" | "bottom-left";
  origin?: string;
}

export function normalizeShopId(id: string): string {
  return (
    id
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "your-store"
  );
}

export function buildEmbedSnippet(o: EmbedOptions): string {
  const origin = o.origin ?? "https://tryon.studio";
  const accent = /^#[0-9a-f]{6}$/i.test(o.accent) ? o.accent : "#22d3ee";
  const cats = o.categories.length ? o.categories.join(",") : "glasses,hats,earrings";
  return [
    `<!-- Virtual Try-On Studio widget -->`,
    `<script async src="${origin}/widget.js"`,
    `  data-shop="${normalizeShopId(o.shopId)}"`,
    `  data-categories="${cats}"`,
    `  data-accent="${accent}"`,
    `  data-position="${o.position}"></script>`,
  ].join("\n");
}

export function buildShopifyLiquid(o: EmbedOptions): string {
  return [
    `{% comment %} Virtual Try-On button – product.liquid {% endcomment %}`,
    `<button class="vto-try-on" data-vto-product="{{ product.handle }}"`,
    `  data-vto-shop="${normalizeShopId(o.shopId)}">Try it on</button>`,
  ].join("\n");
}

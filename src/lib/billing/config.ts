/**
 * Plans and prices for this app. The same billing module is shared by all of Bhargav's apps;
 * only this file changes between them.
 */

export const APP_ID = "tryon";
export const APP_NAME = "Try-On Studio";
/** What one AI "use" is called in this app. */
export const USE_NAME = { one: "AI styling session", many: "AI styling sessions" };

export type PaidPlanId = "day" | "month";
export type PlanId = "free" | PaidPlanId;

export interface PaidPlan {
  id: PaidPlanId;
  name: string;
  /** Price in paise (₹1 = 100 paise), as Razorpay expects. */
  amount: number;
  /** How long the plan lasts once paid. */
  durationLabel: string;
  /** Most AI uses allowed while the plan is active. */
  limit: number;
}

export const FREE_LIMIT = 3;

export const PAID_PLANS: Record<PaidPlanId, PaidPlan> = {
  day: { id: "day", name: "Day pass", amount: 900, durationLabel: "24 hours", limit: 10 },
  month: { id: "month", name: "Monthly", amount: 4900, durationLabel: "30 days", limit: 60 },
};

/** Most AI calls one use may make. */
export const MAX_CALLS_PER_USE = 8;

/** Accent colours for the pricing page and checkout. */
export const THEME = { accent: "#ff2d95", accent2: "#22d3ee" };

/** Copy for the pricing page. */
export const PRICING_COPY = {
  "chip": "Pay by UPI · no auto-renewal",
  "title": "Your personal stylist for",
  "titleAccent": "less than a chai",
  "sub": "The live try-on mirror and face-shape scan are free forever. Pay once by UPI when you want more AI styling and look reviews. Nothing renews.",
  "free": "Try everything on, free",
  "day": "Plan one big outfit today",
  "month": "Style every look this month"
};

export const PLAN_FEATURES: Record<PlanId, string[]> = {
  free: [
    "Live AR try-on mirror",
    "On-device face-shape scan",
    "3 AI styling sessions by Claude",
    "Snapshots you can download",
  ],
  day: [
    "Up to 10 AI styling sessions in 24 hours",
    "AI look review: Claude rates your snapshot",
    "Stylist chat picks for your face shape",
    "Everything in Free",
  ],
  month: [
    "Up to 60 AI styling sessions in 30 days",
    "AI look review: Claude rates your snapshot",
    "Stylist chat picks for your face shape",
    "Best before weddings and festivals",
  ],
};

export function isPaidPlan(v: unknown): v is PaidPlanId {
  return v === "day" || v === "month";
}

export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

/** Billing is on only when every key it needs is set. Without them the app stays in free demo mode. */
/**
 * Demo-only mode (the default): payments and Claude are off, every feature uses its free demo engine,
 * and no money moves. Set APP_MODE=live in Vercel to switch on Google sign-in, Razorpay plans and Claude.
 */
export function demoOnly(): boolean {
  return process.env.APP_MODE?.trim().toLowerCase() !== "live";
}

export function billingEnabled(): boolean {
  if (demoOnly()) return false;
  return [
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.RAZORPAY_KEY_ID,
    process.env.RAZORPAY_KEY_SECRET,
  ].every((v) => Boolean(v?.trim()));
}

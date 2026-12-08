"use client";

import { useAccount } from "./AccountProvider";
import { BillingPricing } from "./BillingPricing";

/**
 * Shopper plans. With payments on (APP_MODE=live + Supabase + Razorpay keys) it sells the ₹ plans;
 * in demo-only mode it shows the same plans marked "coming soon" and sends people to the free mirror.
 */
export function ShopperPlans() {
  const { billing, ready } = useAccount();
  if (!ready) return <div className="min-h-[28rem]" aria-busy="true" />;
  if (billing) return <BillingPricing />;
  return <BillingPricing demo startHref="/try-on" />;
}

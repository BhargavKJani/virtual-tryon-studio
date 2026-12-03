"use client";

import Link from "next/link";
import { useAccount } from "./AccountProvider";
import { BillingPricing } from "./BillingPricing";

/** Real UPI plans when Razorpay + Supabase are configured; otherwise everything stays free in demo mode. */
export function ShopperPlans() {
  const { billing, ready } = useAccount();
  if (billing) return <BillingPricing />;
  return (
    <div className="glass mx-auto max-w-xl rounded-3xl p-8 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">Everything is free right now</h1>
      <p className="mt-3 text-white/60">{ready ? "The mirror, face-shape scan and demo stylist are free to use." : "Loading plans…"}</p>
      <Link href="/try-on" className="btn btn-primary mt-6 inline-flex">Open the mirror</Link>
    </div>
  );
}

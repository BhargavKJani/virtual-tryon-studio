import type { Metadata } from "next";
import Link from "next/link";
import { ShopperPlans } from "@/components/shopper-plans";

export const metadata: Metadata = { title: "Plans for shoppers", description: "Try everything on free. Pay ₹9 by UPI for a day of AI styling and look reviews." };

const FAQ = [
  ["Is my camera video uploaded?", "No. Face tracking and the face-shape scan run on your device. Only a snapshot you choose to review is sent to Claude, and it isn't stored."],
  ["What is an AI styling session?", "One stylist chat (up to 8 messages) or one AI look review of a snapshot."],
  ["Do paid plans renew automatically?", "No. You pay once by UPI and the plan ends on its own, so there is nothing to cancel."],
  ["I run a store. Can I add this mirror to my site?", "Yes. See the brand plans for the embeddable widget and Shopify app."],
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl py-8">
      <ShopperPlans />
      <div className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-2xl font-bold">FAQ</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="glass group rounded-2xl p-5">
              <summary className="cursor-pointer list-none font-medium text-white">{q}</summary>
              <p className="mt-3 text-sm text-white/60">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-white/50">
          Selling accessories online? <Link href="/brands" className="text-cyan-300 underline">See brand plans →</Link>
        </p>
      </div>
    </div>
  );
}

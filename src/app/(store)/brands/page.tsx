import type { Metadata } from "next";
import { BarChart3, Code2, Gauge, ShieldCheck, ShoppingCart, Store } from "lucide-react";
import { EmbedBuilder, PricingTable, RoiCalculator } from "@/components/brands-tools";

export const metadata: Metadata = {
  title: "For brands",
  description: "Add a real-time virtual try-on mirror to any store with one script tag or the Shopify app.",
};

const STEPS = [
  { icon: Store, title: "Connect your catalogue", body: "Install the Shopify app or sync a product feed. Transparent PNG/SVG product shots are auto-fitted." },
  { icon: Code2, title: "Drop in one script tag", body: "A floating “Try it on” button opens the mirror in a lightweight, isolated iframe." },
  { icon: ShoppingCart, title: "Sell more, return less", body: "Add-to-cart events post back to your store, and analytics show which looks convert." },
];

const PERKS = [
  { icon: Gauge, title: "Edge-fast", body: "~4 MB model, cached after first load. On-device inference at 30-60 fps." },
  { icon: ShieldCheck, title: "Privacy by design", body: "Video never leaves the shopper's device, which keeps you GDPR/CCPA friendly." },
  { icon: BarChart3, title: "Analytics", body: "Try-on → add-to-cart funnel, top products, snapshot shares." },
];

const FAQ = [
  ["Do shoppers need to install anything?", "No. It runs in any modern browser on desktop and mobile, with photo-upload and sample-model fallbacks."],
  ["What product assets do I need?", "A transparent front-facing PNG or SVG per SKU. Our Enterprise pipeline can generate them from studio photos."],
  ["How is a “try-on” counted?", "One shopper session with at least one product rendered on a face. Snapshots and switching products are free."],
  ["Can I cancel anytime?", "Yes. Monthly plans cancel instantly; annual plans are refunded pro-rata within 30 days."],
];

export default function BrandsPage() {
  return (
    <div className="flex flex-col gap-24">
      <section className="pt-6 text-center animate-fade-up">
        <p className="mb-4 inline-flex rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-3 py-1 text-xs text-fuchsia-200">
          Virtual Try-On Studio for business
        </p>
        <h1 className="mx-auto max-w-4xl font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight sm:text-6xl">
          Turn browsers into <span className="text-neon">buyers</span> with live AR try-on
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-white/60">
          The mirror you just used, as an embeddable widget and Shopify app. Glasses, hats and earrings fitted to every shopper&apos;s face in real time.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <a href="#pricing" className="btn btn-primary !px-6 !py-3">See pricing</a>
          <a href="#embed" className="btn btn-ghost !px-6 !py-3">Build your embed</a>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="glass rounded-2xl p-6">
            <span className="font-mono text-xs text-cyan-300">0{i + 1}</span>
            <s.icon className="my-3 text-fuchsia-300" size={26} />
            <h3 className="mb-1 font-semibold">{s.title}</h3>
            <p className="text-sm text-white/55">{s.body}</p>
          </div>
        ))}
      </section>

      <section id="embed" className="scroll-mt-24">
        <h2 className="mb-2 font-[family-name:var(--font-display)] text-3xl font-bold">Embed it in 30 seconds</h2>
        <p className="mb-6 max-w-2xl text-white/55">Configure the widget, copy the snippet, and paste it before <code className="text-cyan-300">&lt;/body&gt;</code>. The preview on the right is the real widget.</p>
        <EmbedBuilder />
      </section>

      <section id="pricing" className="scroll-mt-24">
        <h2 className="mb-2 text-center font-[family-name:var(--font-display)] text-3xl font-bold">Simple, usage-based pricing</h2>
        <p className="mb-8 text-center text-white/55">Every plan starts with a 14-day free trial. No credit card required.</p>
        <PricingTable />
      </section>

      <section>
        <h2 className="mb-6 font-[family-name:var(--font-display)] text-3xl font-bold">What&apos;s it worth to you?</h2>
        <RoiCalculator />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {PERKS.map((p) => (
          <div key={p.title} className="glass rounded-2xl p-6">
            <p.icon className="mb-3 text-cyan-300" size={24} />
            <h3 className="mb-1 font-semibold">{p.title}</h3>
            <p className="text-sm text-white/55">{p.body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto w-full max-w-3xl">
        <h2 className="mb-6 text-center font-[family-name:var(--font-display)] text-3xl font-bold">FAQ</h2>
        <div className="space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="glass group rounded-2xl p-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none justify-between font-medium">
                {q} <span className="text-cyan-300 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-white/60">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

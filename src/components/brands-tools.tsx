"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  TIERS,
  buildEmbedSnippet,
  buildShopifyLiquid,
  estimateRoi,
  normalizeShopId,
  tierPrice,
  type EmbedOptions,
} from "@/lib/brands";

export function PricingTable() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div>
      <div className="mb-8 flex justify-center">
        <div className="glass flex gap-1 rounded-full p-1 text-sm" role="radiogroup" aria-label="Billing period">
          {(["monthly", "annual"] as const).map((b) => (
            <button
              key={b}
              role="radio"
              aria-checked={billing === b}
              onClick={() => setBilling(b)}
              data-testid={`billing-${b}`}
              className={`rounded-full px-4 py-1.5 capitalize transition ${billing === b ? "bg-gradient-to-r from-cyan-400 to-violet-400 font-semibold text-[#05040d]" : "text-white/65"}`}
            >
              {b} {b === "annual" && <span className="ml-1 text-[10px]">2 months free</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {TIERS.map((t) => (
          <div
            key={t.id}
            data-testid={`tier-${t.id}`}
            className={`glass relative flex flex-col rounded-3xl p-6 transition hover:-translate-y-1 ${t.highlight ? "neon-border shadow-[0_0_60px_-20px_rgb(167_139_250/0.8)]" : ""}`}
          >
            {t.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 px-3 py-0.5 text-xs font-semibold">
                Most popular
              </span>
            )}
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">{t.name}</h3>
            <p className="mt-1 text-xs text-white/50">{t.tryOns}</p>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-[family-name:var(--font-display)] text-4xl font-extrabold" data-testid={`price-${t.id}`}>
                {tierPrice(t, billing)}
              </span>
              {t.monthly !== null && <span className="text-sm text-white/50">/mo{billing === "annual" && ", billed yearly"}</span>}
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-white/75">
              {t.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check size={16} className="mt-0.5 shrink-0 text-cyan-300" /> {f}
                </li>
              ))}
            </ul>
            <button className={`btn mt-6 w-full ${t.highlight ? "btn-primary" : "btn-ghost"}`} onClick={() => setChosen(t.name)}>
              {t.cta}
            </button>
          </div>
        ))}
      </div>
      {chosen && (
        <p className="mt-6 text-center text-sm text-emerald-200" role="status">
          🎉 Demo: you picked <strong>{chosen}</strong>. In production this opens Shopify billing / Stripe checkout.
        </p>
      )}
    </div>
  );
}

const ACCENTS = ["#22d3ee", "#a78bfa", "#f472b6", "#34d399", "#fbbf24"];

export function EmbedBuilder() {
  const [opts, setOpts] = useState<EmbedOptions>({
    shopId: "aurora-eyewear",
    categories: ["glasses", "hats", "earrings"],
    accent: "#22d3ee",
    position: "bottom-right",
  });
  const [tab, setTab] = useState<"script" | "shopify">("script");
  const [copied, setCopied] = useState(false);
  const snippet = useMemo(
    () => (tab === "script" ? buildEmbedSnippet(opts) : buildShopifyLiquid(opts)),
    [opts, tab],
  );
  const previewSrc = `/embed?shop=${normalizeShopId(opts.shopId)}&categories=${opts.categories.join(",")}&accent=${encodeURIComponent(opts.accent)}`;

  const toggleCat = (c: string) =>
    setOpts((o) => ({
      ...o,
      categories: o.categories.includes(c) ? o.categories.filter((x) => x !== c) : [...o.categories, c],
    }));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      /* clipboard may be blocked */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="glass flex flex-col gap-4 rounded-3xl p-5">
        <label className="text-sm">
          <span className="mb-1 block text-white/60">Store ID</span>
          <input
            value={opts.shopId}
            onChange={(e) => setOpts({ ...opts, shopId: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 outline-none focus:border-cyan-400/60"
            data-testid="embed-shop"
          />
        </label>
        <div className="text-sm">
          <span className="mb-1 block text-white/60">Categories</span>
          <div className="flex gap-2">
            {["glasses", "hats", "earrings"].map((c) => (
              <button
                key={c}
                onClick={() => toggleCat(c)}
                aria-pressed={opts.categories.includes(c)}
                className={`rounded-full border px-3 py-1 capitalize transition ${opts.categories.includes(c) ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 text-white/50"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <span className="mb-1 block text-white/60">Accent</span>
            <div className="flex gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a}
                  onClick={() => setOpts({ ...opts, accent: a })}
                  aria-label={`Accent ${a}`}
                  className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-[#0b0918] transition ${opts.accent === a ? "ring-2 ring-white" : ""}`}
                  style={{ background: a }}
                />
              ))}
            </div>
          </div>
          <label>
            <span className="mb-1 block text-white/60">Button position</span>
            <select
              value={opts.position}
              onChange={(e) => setOpts({ ...opts, position: e.target.value as EmbedOptions["position"] })}
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 outline-none"
            >
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </label>
        </div>
        <div>
          <div className="mb-2 flex gap-1 text-xs">
            {(["script", "shopify"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1 ${tab === t ? "bg-white/15" : "text-white/50"}`}>
                {t === "script" ? "Any website" : "Shopify (Liquid)"}
              </button>
            ))}
          </div>
          <div className="relative">
            <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/60 p-4 font-mono text-xs leading-relaxed text-cyan-100" data-testid="embed-snippet">
              {snippet}
            </pre>
            <button className="btn btn-ghost absolute right-2 top-2 !px-2.5 !py-1 text-xs" onClick={copy} data-testid="copy-snippet">
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
      <div className="glass relative overflow-hidden rounded-3xl p-3">
        <div className="mb-2 flex items-center gap-1.5 px-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-3 truncate rounded-full bg-white/5 px-3 py-0.5 font-mono text-[11px] text-white/50">
            {normalizeShopId(opts.shopId)}.myshop.com/products/frames
          </span>
        </div>
        <iframe
          key={previewSrc}
          src={previewSrc}
          title="Widget preview"
          className="h-[640px] w-full rounded-2xl border border-white/10 bg-[#05040d]"
          data-testid="embed-preview"
        />
      </div>
    </div>
  );
}

export function RoiCalculator() {
  const [visitors, setVisitors] = useState(40000);
  const [cr, setCr] = useState(1.8);
  const [aov, setAov] = useState(1500);
  const r = estimateRoi({ monthlyVisitors: visitors, conversionRate: cr, averageOrderValue: aov });
  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  return (
    <div className="glass grid gap-6 rounded-3xl p-6 md:grid-cols-2">
      <div className="space-y-4 text-sm">
        <Range label="Monthly visitors" value={visitors} min={1000} max={500000} step={1000} onChange={setVisitors} display={visitors.toLocaleString("en-US")} />
        <Range label="Conversion rate" value={cr} min={0.2} max={6} step={0.1} onChange={setCr} display={`${cr.toFixed(1)}%`} />
        <Range label="Average order value" value={aov} min={200} max={10000} step={100} onChange={setAov} display={`₹${aov.toLocaleString("en-IN")}`} />
      </div>
      <div className="flex flex-col justify-center gap-3">
        <p className="text-sm text-white/55">Estimated extra revenue per month with try-on (+25% conversion, -4% returns)</p>
        <p className="font-[family-name:var(--font-display)] text-5xl font-extrabold text-neon" data-testid="roi-extra">
          {fmt(r.extraRevenue)}
        </p>
        <p className="text-sm text-white/55">
          ≈ {r.extraOrders.toLocaleString("en-US")} extra orders on a {fmt(r.baseRevenue)} baseline. Growth pays for itself{" "}
          {r.extraRevenue > 0 ? `${Math.max(1, Math.round(r.extraRevenue / 9999))}×` : "-"} over.
        </p>
      </div>
    </div>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-white/70">
        {label} <span className="font-mono text-cyan-300">{display}</span>
      </span>
      <input type="range" className="w-full" value={value} min={min} max={max} step={step} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

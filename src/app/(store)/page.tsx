import Link from "next/link";
import { ArrowRight, Bot, Camera, ImageUp, Puzzle, ScanFace, Share2, Sparkles, Star } from "lucide-react";
import { HeroMirror } from "@/components/hero-mirror";
import { ProductCard } from "@/components/product-card";
import { PRODUCTS } from "@/lib/products";

const FEATURES = [
  { icon: ScanFace, title: "Live face tracking", body: "MediaPipe Face Landmarker maps 478 points in real time, so frames, hats and earrings follow every tilt." },
  { icon: ImageUp, title: "Photo upload", body: "No webcam? Drop in a selfie. We detect your face in the photo and fit products automatically." },
  { icon: Sparkles, title: "Face-shape scan", body: "Your camera measures forehead, cheekbones and jaw on your device and tells you if you're round, oval, square or heart. Nothing is uploaded." },
  { icon: Star, title: "AI look review", body: "Snap a look and Claude rates it out of 10, says what works and suggests pieces that suit your face better." },
  { icon: Share2, title: "Snapshot your look", body: "Capture a watermarked PNG of your outfit and download or share it in one tap." },
  { icon: Bot, title: "AI stylist", body: "Lumi, powered by Claude, picks pieces for your face shape, budget in ₹ and occasion: weddings, festivals, college or office." },
  { icon: Puzzle, title: "Embeddable widget", body: "Brands add the whole mirror to any store with one script tag or our Shopify app." },
];

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.badge).slice(0, 4);
  return (
    <div className="flex flex-col gap-24">
      <section className="grid items-center gap-12 pt-6 lg:grid-cols-2">
        <div className="animate-fade-up">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" /> Real-time AR try-on in the browser
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Try it on. <br />
            <span className="text-neon">Before you buy it.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/65">
            Glasses, hats and earrings, mapped to your face live through your webcam. Snap your look, ask our AI stylist, and check out with confidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/try-on" className="btn btn-primary !px-6 !py-3 text-base" data-testid="hero-cta">
              <ScanFace size={18} /> Open the mirror
            </Link>
            <Link href="/brands" className="btn btn-ghost !px-6 !py-3 text-base">
              For brands <ArrowRight size={16} />
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              ["+38%", "conversion lift*"],
              ["-27%", "fewer returns*"],
              ["<1s", "to first try-on"],
            ].map(([k, v]) => (
              <div key={v} className="glass rounded-2xl p-3">
                <dt className="font-[family-name:var(--font-display)] text-xl font-bold text-cyan-300">{k}</dt>
                <dd className="text-[11px] text-white/50">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[10px] text-white/30">*Illustrative figures for this demo.</p>
        </div>
        <HeroMirror />
      </section>

      <section>
        <h2 className="mb-2 font-[family-name:var(--font-display)] text-2xl font-bold">A fitting room that lives in a tab</h2>
        <p className="mb-8 max-w-2xl text-white/55">Everything runs client-side: your camera feed never leaves your device.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="glass group rounded-2xl p-5 transition hover:-translate-y-1 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <f.icon className="mb-3 text-cyan-300 transition group-hover:text-fuchsia-300" size={24} />
              <h3 className="mb-1 font-semibold">{f.title}</h3>
              <p className="text-sm text-white/55">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">Trending in the mirror</h2>
          <Link href="/shop" className="text-sm text-cyan-300 hover:underline">View all →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      <section className="glass neon-border relative overflow-hidden rounded-3xl p-8 sm:p-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-fuchsia-300">For brands</p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold">Put this mirror on your store.</h2>
            <p className="mt-3 max-w-xl text-white/60">One script tag or a Shopify app install. Plans from ₹2,999/month, with a 14-day free trial.</p>
          </div>
          <Link href="/brands" className="btn btn-primary !px-6 !py-3">See pricing <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}

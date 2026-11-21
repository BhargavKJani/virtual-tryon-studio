import type { Metadata } from "next";
import { Catalogue } from "@/components/catalogue";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">
        The <span className="text-neon">Collection</span>
      </h1>
      <p className="mt-2 max-w-2xl text-white/55">Thirteen original pieces, every one ready for the virtual mirror.</p>
      <Catalogue />
    </div>
  );
}

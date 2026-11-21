import type { Metadata } from "next";
import { Suspense } from "react";
import { EmbedExperience } from "@/components/try-on-experience";

export const metadata: Metadata = { title: "Try-On Widget", robots: { index: false } };

export default function EmbedPage() {
  return (
    <div className="p-3">
      <Suspense fallback={<div className="glass h-96 animate-pulse rounded-3xl" />}>
        <EmbedExperience />
      </Suspense>
      <p className="mt-3 text-center text-[11px] text-white/40">
        Powered by <span className="text-cyan-300">Virtual Try-On Studio</span>
      </p>
    </div>
  );
}

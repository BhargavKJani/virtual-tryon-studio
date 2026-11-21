import type { Metadata } from "next";
import { Suspense } from "react";
import { TryOnExperience } from "@/components/try-on-experience";

export const metadata: Metadata = { title: "Try-On Mirror" };

export default function TryOnPage() {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">
            Virtual <span className="text-neon">Mirror</span>
          </h1>
          <p className="mt-2 max-w-2xl text-white/55">
            Start your camera, upload a selfie or use a sample model. Mix one item per category, fine-tune the fit, then snapshot your look.
          </p>
        </div>
        <p className="text-xs text-white/40">🔒 Video is processed on your device and never uploaded.</p>
      </div>
      <Suspense fallback={<div className="glass h-[60vh] animate-pulse rounded-3xl" />}>
        <TryOnExperience />
      </Suspense>
    </div>
  );
}

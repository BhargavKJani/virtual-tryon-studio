"use client";

import { Loader2, ScanFace, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { postWithSession } from "@/lib/ai-session";
import { formatPrice, getProduct, type FaceShape } from "@/lib/products";
import type { LookReview } from "@/lib/review";
import { useAccount } from "./AccountProvider";

/** Shrinks a snapshot to a ≤768px JPEG so the review is fast and cheap. */
async function toJpeg(dataUrl: string, max = 768): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

export function LookReviewPanel({
  snapshot,
  worn,
  faceShape,
  onTry,
  onClose,
}: {
  snapshot: string;
  worn: string[];
  faceShape: FaceShape | null;
  onTry: (id: string) => void;
  onClose: () => void;
}) {
  const acc = useAccount();
  const [review, setReview] = useState<LookReview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const image = await toJpeg(snapshot);
        const { data, notice: n } = await postWithSession<LookReview & { sessionOk?: boolean }>(acc, "/api/review", {
          image,
          productIds: worn,
          ...(faceShape ? { faceShape } : {}),
        });
        if (cancelled) return;
        setReview(data);
        setNotice(n ?? (data.mode === "demo" && acc.billing && acc.ai && !acc.account ? "Sign in with Google for 3 free AI reviews by Claude." : null));
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Review once per snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot]);

  const pct = review ? review.score * 10 : 0;
  return (
    <section className="glass grid gap-5 rounded-3xl p-5 md:grid-cols-[180px_1fr]" data-testid="look-review" aria-label="AI look review">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={snapshot} alt="Your look" className="w-full rounded-2xl ring-1 ring-white/15" />
      <div>
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-fuchsia-300" />
          <h2 className="font-semibold">AI look review</h2>
          {review && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/70">{review.mode === "ai" ? "Claude vision" : "Quick review"}</span>
          )}
          <button type="button" onClick={onClose} aria-label="Close review" className="ml-auto rounded-lg p-1 text-white/50 hover:bg-white/10 hover:text-white">
            <X size={16} />
          </button>
        </div>
        {!review && !error && (
          <p className="mt-4 flex items-center gap-2 text-sm text-white/60">
            <Loader2 size={16} className="animate-spin" /> Lumi is looking at your look…
          </p>
        )}
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
        {review && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full"
                style={{ background: `conic-gradient(#ff2d95 ${pct}%, rgba(255,255,255,0.08) ${pct}% 100%)` }}
                data-testid="review-score"
              >
                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#0b0a18] text-lg font-bold">{review.score}</div>
              </div>
              <p className="text-white/90">{review.verdict}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {review.works.length > 0 && (
                <ul className="space-y-1 text-sm text-emerald-200">
                  {review.works.map((w) => <li key={w}>✓ {w}</li>)}
                </ul>
              )}
              {review.tweaks.length > 0 && (
                <ul className="space-y-1 text-sm text-amber-200">
                  {review.tweaks.map((t) => <li key={t}>→ {t}</li>)}
                </ul>
              )}
            </div>
            {review.swapIds.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {review.swapIds.map((id) => {
                  const p = getProduct(id);
                  if (!p) return null;
                  return (
                    <button key={id} type="button" onClick={() => onTry(id)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2 pr-3 text-left text-xs hover:border-cyan-300/40" data-testid="review-swap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="h-7 w-10 object-contain" />
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-cyan-300">{formatPrice(p.price)}</span>
                      </span>
                      <ScanFace size={14} className="ml-1 text-white/60" />
                    </button>
                  );
                })}
              </div>
            )}
            {notice && <p className="text-xs text-amber-200">{notice}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

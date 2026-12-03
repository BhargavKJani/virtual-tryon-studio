"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { EMPTY_SELECTION, TryOnStudio, selectionWith, type Selection } from "./try-on-studio";
import { StylistChat } from "./stylist-chat";
import { useCart } from "./cart-provider";
import { getProduct, type Category, type FaceShape } from "@/lib/products";
import { SHAPE_ADVICE, SHAPE_LABEL } from "@/lib/face-shape";
import { FACE_SHAPES } from "@/lib/stylist";
import { LookReviewPanel } from "./look-review";

function initialSelection(productId: string | null): Selection {
  if (productId && getProduct(productId)) return selectionWith(EMPTY_SELECTION, productId);
  return { ...EMPTY_SELECTION, glasses: "nova-aviator" };
}

export function TryOnExperience() {
  const params = useSearchParams();
  const [selected, setSelected] = useState<Selection>(() => initialSelection(params.get("product")));
  const { dispatch, notify } = useCart();

  const addLook = (ids: string[]) => {
    ids.forEach((id) => dispatch({ type: "add", productId: id }));
    notify(`Added ${ids.length} item${ids.length > 1 ? "s" : ""} to bag`);
  };

  const tryProduct = (id: string) => {
    const p = getProduct(id);
    if (!p) return;
    setSelected((s) => ({ ...s, [p.category]: id }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [scanned, setScanned] = useState<FaceShape | null>(null);
  const [chosen, setChosen] = useState<FaceShape | null>(null);
  const faceShape = chosen ?? scanned;
  const [review, setReview] = useState<{ snapshot: string; worn: string[] } | null>(null);

  return (
    <div className="grid gap-6">
      <TryOnStudio
        selected={selected}
        onSelectedChange={setSelected}
        onAddToBag={addLook}
        onFaceShape={setScanned}
        onReviewSnapshot={(snapshot) => setReview({ snapshot, worn: Object.values(selected).filter(Boolean) as string[] })}
      />
      <section className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm" data-testid="face-shape">
        <span className="text-white/60">Face shape</span>
        <select
          className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-white"
          value={faceShape ?? ""}
          onChange={(e) => setChosen((e.target.value || null) as FaceShape | null)}
          aria-label="Face shape"
        >
          <option value="">{scanned ? `${SHAPE_LABEL[scanned]} (scanned)` : "Not scanned yet"}</option>
          {FACE_SHAPES.map((f) => (
            <option key={f} value={f}>{SHAPE_LABEL[f]}</option>
          ))}
        </select>
        <span className="text-white/70">
          {faceShape ? SHAPE_ADVICE[faceShape] : "Start your camera or upload a selfie: the scan runs on your device and nothing is uploaded."}
        </span>
      </section>
      {review && (
        <LookReviewPanel
          key={review.snapshot.slice(-64)}
          snapshot={review.snapshot}
          worn={review.worn}
          faceShape={faceShape}
          onTry={tryProduct}
          onClose={() => setReview(null)}
        />
      )}
      <StylistChat onTry={tryProduct} faceShape={faceShape} />
    </div>
  );
}

/** Minimal experience used inside the embeddable widget iframe. */
export function EmbedExperience() {
  const params = useSearchParams();
  const cats = (params.get("categories") ?? "glasses,hats,earrings")
    .split(",")
    .filter((c): c is Category => c === "glasses" || c === "hats" || c === "earrings");
  const [selected, setSelected] = useState<Selection>(() => initialSelection(params.get("product")));
  const { dispatch, notify } = useCart();
  return (
    <TryOnStudio
      compact
      categories={cats.length ? cats : undefined}
      selected={selected}
      onSelectedChange={setSelected}
      onAddToBag={(ids) => {
        ids.forEach((id) => dispatch({ type: "add", productId: id }));
        notify("Added to your store bag");
        window.parent?.postMessage({ type: "vto:add-to-cart", productIds: ids }, "*");
      }}
    />
  );
}

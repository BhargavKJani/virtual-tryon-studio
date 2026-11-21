"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { EMPTY_SELECTION, TryOnStudio, selectionWith, type Selection } from "./try-on-studio";
import { StylistChat } from "./stylist-chat";
import { useCart } from "./cart-provider";
import { getProduct, type Category } from "@/lib/products";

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

  return (
    <div className="grid gap-6">
      <TryOnStudio selected={selected} onSelectedChange={setSelected} onAddToBag={addLook} />
      <StylistChat onTry={tryProduct} />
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

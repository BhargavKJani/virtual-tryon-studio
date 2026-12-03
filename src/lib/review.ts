import { PRODUCTS, getProduct, type FaceShape, type Product } from "./products";

export interface LookReview {
  score: number;
  verdict: string;
  works: string[];
  tweaks: string[];
  swapIds: string[];
  mode: "ai" | "demo";
}

export const REVIEW_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["score", "verdict", "works", "tweaks", "swapIds"],
  properties: {
    score: { type: "integer" },
    verdict: { type: "string" },
    works: { type: "array", items: { type: "string" } },
    tweaks: { type: "array", items: { type: "string" } },
    swapIds: { type: "array", items: { type: "string" } },
  },
} as const;

export function reviewSystemPrompt(): string {
  const catalogue = PRODUCTS.map((p) => `- ${p.id} | ${p.name} | ${p.category} | flatters ${p.faceShapes.join("/")} | ${p.styles.join(", ")}`).join("\n");
  return [
    "You are Lumi, a kind, honest fashion stylist reviewing a virtual try-on snapshot from an Indian accessories store.",
    "The accessories in the photo are digital overlays; judge the styling (fit with face shape, proportions, colours, occasion), not the image quality or the person's looks.",
    "Never comment on body, weight, skin colour or attractiveness. Be encouraging and specific.",
    "score: 1-10 for how well the accessories suit this face. verdict: one upbeat sentence. works: 2-3 short points. tweaks: 1-3 short, actionable suggestions.",
    "swapIds: 0-3 catalogue ids that would suit them better or complete the look (never the ones already worn).",
    "Catalogue:",
    catalogue,
  ].join("\n");
}

export function sanitizeReview(raw: unknown, worn: string[]): Omit<LookReview, "mode"> {
  const r = (raw ?? {}) as Record<string, unknown>;
  const strs = (v: unknown, n: number) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").map((x) => x.slice(0, 200)).slice(0, n) : []);
  return {
    score: Math.min(10, Math.max(1, Math.round(Number(r.score) || 7))),
    verdict: typeof r.verdict === "string" ? r.verdict.slice(0, 240) : "A fun look!",
    works: strs(r.works, 3),
    tweaks: strs(r.tweaks, 3),
    swapIds: strs(r.swapIds, 3).filter((id) => getProduct(id) && !worn.includes(id)),
  };
}

/** Rule-based review for demo mode: scores how many worn pieces flatter the scanned face shape. */
export function mockReview(worn: string[], shape?: FaceShape): LookReview {
  const items = worn.map(getProduct).filter((p): p is Product => !!p);
  if (!items.length) {
    return { score: 5, verdict: "Add a pair of glasses, a hat or earrings and I'll review the look.", works: [], tweaks: ["Pick at least one piece from the mirror first."], swapIds: [], mode: "demo" };
  }
  const fits = shape ? items.filter((p) => p.faceShapes.includes(shape)) : items;
  const score = shape ? Math.round(5 + (5 * fits.length) / items.length) : 7;
  const missing = (["glasses", "hats", "earrings"] as const).filter((c) => !items.some((p) => p.category === c));
  const swaps = PRODUCTS.filter((p) => !worn.includes(p.id) && (!shape || p.faceShapes.includes(shape)) && (missing.includes(p.category as (typeof missing)[number]) || items.some((i) => i.category === p.category && shape && !i.faceShapes.includes(shape))))
    .slice(0, 3)
    .map((p) => p.id);
  return {
    score,
    verdict: score >= 8 ? "This look really works for you!" : "A good start; a couple of swaps will make it pop.",
    works: fits.map((p) => `${p.name} suits a ${shape ?? "balanced"} face.`).slice(0, 3),
    tweaks: [
      ...items.filter((p) => shape && !p.faceShapes.includes(shape)).map((p) => `${p.name} is less flattering for a ${shape} face; try one of the picks below.`),
      ...(missing.length ? [`Add ${missing[0]} to finish the look.`] : []),
    ].slice(0, 3),
    swapIds: swaps,
    mode: "demo",
  };
}

const DATA_URL = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

export function parseImage(v: unknown): { mediaType: "image/jpeg" | "image/png" | "image/webp"; data: string } | null {
  if (typeof v !== "string" || v.length > 2_000_000) return null;
  const m = v.match(DATA_URL);
  return m ? { mediaType: `image/${m[1]}` as "image/jpeg", data: m[2] } : null;
}

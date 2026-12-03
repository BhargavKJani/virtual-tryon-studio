import { PRODUCTS, type Category, type FaceShape, type Product, type Style, formatPrice } from "./products";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StylistReply {
  reply: string;
  productIds: string[];
  mode: "ai" | "demo";
}

// Haiku 5.5 keeps an AI styling session well under ₹1, so the ₹9 / ₹49 plans stay profitable.
export const STYLIST_MODEL = "claude-haiku-5-5";

export const FACE_SHAPES: FaceShape[] = ["round", "oval", "square", "heart"];

export function buildSystemPrompt(faceShape?: FaceShape): string {
  const catalogue = PRODUCTS.map(
    (p) =>
      `- ${p.id} | ${p.name} | ${p.category} | ${formatPrice(p.price)} | styles: ${p.styles.join(", ")} | flatters: ${p.faceShapes.join(", ")} face shapes | ${p.description}`,
  ).join("\n");
  return [
    "You are Lumi, the friendly AI stylist for Neon Atelier, a demo accessories store with a virtual try-on mirror.",
    "Help shoppers pick glasses, hats and earrings. Ask at most one short clarifying question when needed.",
    "Only recommend products from this catalogue (id | name | category | price | details):",
    catalogue,
    "Keep replies under 110 words, warm and specific, and explain *why* each pick suits them (face shape, occasion, style).",
    "Finish every reply with one final line in exactly this format, listing 1-3 product ids you recommend:",
    "PRODUCTS: id-one, id-two",
    "Prices are in Indian rupees. Many shoppers are dressing for weddings, festivals, college or office in India.",
    faceShape ? `The mirror's on-device face scan says this shopper has a ${faceShape} face. Use it unless they say otherwise.` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Pull the trailing PRODUCTS line out of a model reply. */
export function parseRecommendation(text: string): { reply: string; productIds: string[] } {
  const match = text.match(/^\s*PRODUCTS:\s*(.*)$/im);
  const ids = match
    ? match[1]
        .split(/[,\s]+/)
        .map((s) => s.trim().toLowerCase().replace(/[^a-z0-9-]/g, ""))
        .filter((id) => PRODUCTS.some((p) => p.id === id))
    : [];
  const reply = (match ? text.replace(match[0], "") : text).trim();
  return { reply, productIds: Array.from(new Set(ids)).slice(0, 3) };
}

const SHAPES: FaceShape[] = ["round", "oval", "square", "heart"];
const STYLE_WORDS: Record<Style, string[]> = {
  futuristic: ["futur", "neon", "cyber", "tech", "rave", "festival", "holo", "sci"],
  classic: ["classic", "work", "office", "interview", "timeless", "elegant", "wedding"],
  minimal: ["minimal", "simple", "subtle", "clean", "everyday", "understated"],
  bold: ["bold", "party", "statement", "night", "loud", "date"],
  retro: ["retro", "vintage", "70s", "80s", "90s"],
  playful: ["fun", "playful", "cute", "casual", "weekend", "colorful", "colourful"],
};
const CATEGORY_WORDS: Record<Category, string[]> = {
  glasses: ["glass", "sunglass", "frame", "shades", "visor", "eyewear", "spectacle"],
  hats: ["hat", "cap", "beanie", "fedora", "beret"],
  earrings: ["earring", "hoop", "stud", "jewel", "drop"],
};

const SHAPE_TIPS: Record<FaceShape, string> = {
  round: "For a round face, angular and upswept shapes add definition",
  oval: "Oval faces are balanced, so you can pull off almost anything",
  square: "Soft, curved lines balance a strong square jaw",
  heart: "For a heart-shaped face, wider bottoms and brims balance a broader forehead",
};

export function detectIntent(text: string) {
  const t = text.toLowerCase();
  const shape = SHAPES.find((s) => t.includes(s));
  const styles = (Object.keys(STYLE_WORDS) as Style[]).filter((s) =>
    STYLE_WORDS[s].some((w) => t.includes(w)),
  );
  const categories = (Object.keys(CATEGORY_WORDS) as Category[]).filter((c) =>
    CATEGORY_WORDS[c].some((w) => t.includes(w)),
  );
  const budgetMatch = t.match(/(?:under|below|less than|max|within|<)\s*(?:₹|rs\.?|inr|\$)?\s*(\d[\d,]{1,7})/);
  const budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, "")) : undefined;
  return { shape, styles, categories, budget };
}

export function scoreProduct(p: Product, intent: ReturnType<typeof detectIntent>): number {
  let score = 0;
  if (intent.shape && p.faceShapes.includes(intent.shape)) score += 3;
  score += intent.styles.filter((s) => p.styles.includes(s)).length * 2;
  if (intent.categories.length) score += intent.categories.includes(p.category) ? 4 : -10;
  if (intent.budget !== undefined && p.price > intent.budget) score -= 20;
  if (p.badge === "Bestseller") score += 0.5;
  return score;
}

/** Deterministic, offline stylist used when no ANTHROPIC_API_KEY is configured. */
export function mockStylist(messages: ChatMessage[]): StylistReply {
  const userText = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join(" ");
  const last = messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
  const intent = detectIntent(userText);
  const lastIntent = detectIntent(last);
  // Most recent message wins for category.
  if (lastIntent.categories.length) intent.categories = lastIntent.categories;

  const ranked = [...PRODUCTS]
    .map((p) => ({ p, s: scoreProduct(p, intent) }))
    .filter(({ s }) => s > -5)
    .sort((a, b) => b.s - a.s || a.p.price - b.p.price);

  let picks = ranked.map((r) => r.p);
  if (!intent.categories.length) {
    // Build a full look: best item per category.
    const byCat = new Map<Category, Product>();
    for (const p of picks) if (!byCat.has(p.category)) byCat.set(p.category, p);
    picks = Array.from(byCat.values());
  }
  picks = picks.slice(0, 3);

  if (!picks.length) {
    return {
      reply:
        "I couldn't find anything in that budget yet. Try raising it a little, or tell me which category you love most: glasses, hats or earrings?",
      productIds: [],
      mode: "demo",
    };
  }

  const opener = intent.shape
    ? `${SHAPE_TIPS[intent.shape]}.`
    : "Here's a look I'd put together for you.";
  const vibe = intent.styles.length ? ` Matching your ${intent.styles.join(" + ")} vibe:` : "";
  const lines = picks.map((p) => `• ${p.name} (${formatPrice(p.price)}): ${p.description}`);
  const followUp = intent.shape
    ? "Tap “Try it” to see each one on the mirror."
    : "Tell me your face shape (round, oval, square or heart) and I'll fine-tune these.";
  return {
    reply: [`${opener}${vibe}`, ...lines, followUp].join("\n"),
    productIds: picks.map((p) => p.id),
    mode: "demo",
  };
}

export function sanitizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    .slice(-12);
}

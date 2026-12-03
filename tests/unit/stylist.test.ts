import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildSystemPrompt,
  detectIntent,
  mockStylist,
  parseRecommendation,
  sanitizeMessages,
} from "@/lib/stylist";
import { PRODUCTS, getProduct } from "@/lib/products";
import { GET, POST } from "@/app/api/chat/route";

// `connection()` only works inside a Next request scope.
vi.mock("next/server", () => ({ connection: async () => {} }));

describe("parseRecommendation", () => {
  it("extracts valid product ids and strips the PRODUCTS line", () => {
    const r = parseRecommendation("Go bold!\nThese suit you.\nPRODUCTS: kitsune-cateye, Pixel-Square, fake-item");
    expect(r.reply).toBe("Go bold!\nThese suit you.");
    expect(r.productIds).toEqual(["kitsune-cateye", "pixel-square"]);
  });

  it("handles replies without a PRODUCTS line", () => {
    expect(parseRecommendation("What's your face shape?")).toEqual({ reply: "What's your face shape?", productIds: [] });
  });

  it("dedupes and caps at three", () => {
    const r = parseRecommendation("x\nPRODUCTS: halo-round, halo-round, nova-aviator, synth-visor, pixel-square");
    expect(r.productIds).toEqual(["halo-round", "nova-aviator", "synth-visor"]);
  });
});

describe("detectIntent", () => {
  it("finds face shape, style, category and budget", () => {
    const i = detectIntent("I have a round face and want bold party glasses under $90");
    expect(i.shape).toBe("round");
    expect(i.styles).toContain("bold");
    expect(i.categories).toEqual(["glasses"]);
    expect(i.budget).toBe(90);
  });
});

describe("mockStylist", () => {
  it("recommends only glasses that flatter a round face within budget", () => {
    const r = mockStylist([{ role: "user", content: "round face, glasses under ₹1,500" }]);
    expect(r.mode).toBe("demo");
    expect(r.productIds.length).toBeGreaterThan(0);
    for (const id of r.productIds) {
      const p = getProduct(id)!;
      expect(p.category).toBe("glasses");
      expect(p.price).toBeLessThanOrEqual(1500);
    }
    expect(r.productIds[0]).toMatch(/kitsune-cateye|pixel-square/);
    expect(r.reply).toMatch(/round face/i);
  });

  it("builds a full look across categories when no category is given", () => {
    const r = mockStylist([{ role: "user", content: "futuristic festival vibe" }]);
    const cats = new Set(r.productIds.map((id) => getProduct(id)!.category));
    expect(cats.size).toBe(3);
  });

  it("explains when nothing fits the budget", () => {
    const r = mockStylist([{ role: "user", content: "glasses under $10" }]);
    expect(r.productIds).toEqual([]);
    expect(r.reply).toMatch(/budget/i);
  });
});

describe("prompt and sanitising", () => {
  it("system prompt lists every product id", () => {
    const prompt = buildSystemPrompt();
    for (const p of PRODUCTS) expect(prompt).toContain(p.id);
    expect(prompt).toContain("PRODUCTS:");
  });

  it("sanitizeMessages drops junk and truncates", () => {
    const out = sanitizeMessages([
      { role: "system", content: "hack" },
      { role: "user", content: "  " },
      { role: "user", content: "a".repeat(3000) },
      null,
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].content).toHaveLength(2000);
    expect(sanitizeMessages("nope")).toEqual([]);
  });
});

describe("/api/chat route (demo mode)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("falls back to the mock stylist without an API key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const res = await POST(
      new Request("http://x/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: [{ role: "user", content: "minimal earrings for work" }] }),
      }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.mode).toBe("demo");
    expect(data.productIds.every((id: string) => getProduct(id)?.category === "earrings")).toBe(true);
  });

  it("rejects bad requests", async () => {
    const res = await POST(new Request("http://x/api/chat", { method: "POST", body: "{" }));
    expect(res.status).toBe(400);
    const res2 = await POST(new Request("http://x/api/chat", { method: "POST", body: JSON.stringify({ messages: [] }) }));
    expect(res2.status).toBe(400);
  });

  it("GET reports whether AI is configured", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const data = await (await GET()).json();
    expect(data).toEqual({ ai: false, model: "claude-sonnet-5-5" });
  });
});

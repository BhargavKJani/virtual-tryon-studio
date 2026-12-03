import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/products";
import { mockReview, parseImage, sanitizeReview } from "@/lib/review";

describe("AI look review", () => {
  it("scores demo reviews by face-shape fit and suggests better pieces", () => {
    const fits = PRODUCTS.find((p) => p.category === "glasses" && p.faceShapes.includes("round"))!;
    const misfit = PRODUCTS.find((p) => p.category === "glasses" && !p.faceShapes.includes("round"))!;
    const good = mockReview([fits.id], "round");
    const bad = mockReview([misfit.id], "round");
    expect(good.score).toBeGreaterThan(bad.score);
    expect(bad.tweaks.join(" ")).toMatch(/less flattering/);
    expect(bad.swapIds.every((id) => PRODUCTS.find((p) => p.id === id)!.faceShapes.includes("round"))).toBe(true);
    expect(bad.swapIds).not.toContain(misfit.id);
  });

  it("handles an empty look", () => {
    expect(mockReview([], "oval").tweaks[0]).toMatch(/Pick at least one/);
  });

  it("sanitises model output", () => {
    const worn = [PRODUCTS[0].id];
    const r = sanitizeReview({ score: 42, verdict: 3, works: ["a", 5], swapIds: [PRODUCTS[0].id, PRODUCTS[1].id, "nope"] }, worn);
    expect(r.score).toBe(10);
    expect(r.verdict).toBe("A fun look!");
    expect(r.works).toEqual(["a"]);
    expect(r.swapIds).toEqual([PRODUCTS[1].id]);
  });

  it("accepts only image data URLs", () => {
    expect(parseImage("data:image/jpeg;base64,AAAA")).toEqual({ mediaType: "image/jpeg", data: "AAAA" });
    expect(parseImage("data:text/html;base64,AAAA")).toBeNull();
    expect(parseImage("https://evil.example/x.png")).toBeNull();
  });
});

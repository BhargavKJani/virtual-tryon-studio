import { describe, expect, it } from "vitest";
import {
  LANDMARKS,
  anchorsFromLandmarks,
  computePlacements,
  estimateAnchors,
  faceMetrics,
  fitSize,
  smoothAnchors,
  type FaceAnchors,
} from "@/lib/tryon";
import { getProduct } from "@/lib/products";
import { SAMPLE_MODELS } from "@/lib/sample";

const level: FaceAnchors = {
  leftEye: { x: 300, y: 400 },
  rightEye: { x: 400, y: 400 },
  foreheadTop: { x: 350, y: 280 },
  chin: { x: 350, y: 600 },
  leftEar: { x: 220, y: 430 },
  rightEar: { x: 480, y: 430 },
};

function fakeLandmarks(): { x: number; y: number }[] {
  const pts = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  pts[LANDMARKS.eyeA[0]] = { x: 0.3, y: 0.4 };
  pts[LANDMARKS.eyeA[1]] = { x: 0.4, y: 0.4 };
  pts[LANDMARKS.eyeB[0]] = { x: 0.6, y: 0.4 };
  pts[LANDMARKS.eyeB[1]] = { x: 0.7, y: 0.4 };
  pts[LANDMARKS.foreheadTop] = { x: 0.5, y: 0.2 };
  pts[LANDMARKS.chin] = { x: 0.5, y: 0.8 };
  pts[LANDMARKS.earA] = { x: 0.2, y: 0.45 };
  pts[LANDMARKS.earB] = { x: 0.8, y: 0.45 };
  return pts;
}

describe("anchorsFromLandmarks", () => {
  it("returns null for incomplete landmark sets", () => {
    expect(anchorsFromLandmarks([], 100, 100)).toBeNull();
  });

  it("maps normalized landmarks to pixel space", () => {
    const a = anchorsFromLandmarks(fakeLandmarks(), 1000, 500)!;
    expect(a.leftEye).toEqual({ x: 350, y: 200 });
    expect(a.rightEye).toEqual({ x: 650, y: 200 });
    expect(a.foreheadTop).toEqual({ x: 500, y: 100 });
    expect(a.leftEar.x).toBeCloseTo(200);
  });

  it("keeps left/right ordering when mirrored", () => {
    const a = anchorsFromLandmarks(fakeLandmarks(), 1000, 500, true)!;
    expect(a.leftEye.x).toBeLessThan(a.rightEye.x);
    expect(a.leftEar.x).toBeLessThan(a.rightEar.x);
    expect(a.leftEye.x).toBeCloseTo(350);
  });
});

describe("faceMetrics", () => {
  it("computes eye distance, roll and face size", () => {
    const m = faceMetrics(level);
    expect(m.eyeDistance).toBe(100);
    expect(m.roll).toBe(0);
    expect(m.faceWidth).toBe(260);
    expect(m.faceHeight).toBe(320);
    expect(m.eyeCenter).toEqual({ x: 350, y: 400 });
  });

  it("detects head tilt", () => {
    const tilted = { ...level, rightEye: { x: 400, y: 500 } };
    expect(faceMetrics(tilted).roll).toBeCloseTo(Math.PI / 4);
  });
});

describe("computePlacements", () => {
  const glasses = getProduct("nova-aviator")!;
  const hat = getProduct("orbit-beanie")!;
  const earrings = getProduct("lumen-hoops")!;

  it("centres glasses between the eyes and sizes them by eye distance", () => {
    const [p] = computePlacements(glasses.fit, level);
    expect(p.cx).toBe(350);
    expect(p.cy).toBe(400);
    expect(p.width).toBeCloseTo(100 * glasses.fit.widthRatio);
    expect(p.height).toBeCloseTo(p.width / glasses.fit.aspect);
  });

  it("puts hats on the forehead, scaled by face width", () => {
    const [p] = computePlacements(hat.fit, level);
    expect(p.cx).toBeCloseTo(350);
    expect(p.cy).toBeCloseTo(280 + hat.fit.offsetY * 320);
    expect(p.width).toBeCloseTo(260 * hat.fit.widthRatio);
  });

  it("returns two earring placements below each ear", () => {
    const pl = computePlacements(earrings.fit, level);
    expect(pl).toHaveLength(2);
    expect(pl[0].cx).toBeCloseTo(220 - 0.03 * 260);
    expect(pl[1].cx).toBeCloseTo(480 + 0.03 * 260);
    expect(pl[0].cy).toBeCloseTo(430 + 32);
  });

  it("applies user adjustments", () => {
    const [base] = computePlacements(glasses.fit, level);
    const [adj] = computePlacements(glasses.fit, level, { scale: 1.5, dx: 0.1, dy: -0.1 });
    expect(adj.width).toBeCloseTo(base.width * 1.5);
    expect(adj.cx).toBeCloseTo(base.cx + 26);
    expect(adj.cy).toBeCloseTo(base.cy - 32);
  });

  it("follows head roll", () => {
    const tilted = { ...level, rightEye: { x: 400, y: 410 } };
    const [p] = computePlacements(glasses.fit, tilted);
    expect(p.rotation).toBeCloseTo(Math.atan2(10, 100));
  });
});

describe("helpers", () => {
  it("smoothAnchors interpolates and passes through when no previous", () => {
    expect(smoothAnchors(null, level)).toBe(level);
    const moved = { ...level, leftEye: { x: 310, y: 410 } };
    expect(smoothAnchors(level, moved, 0.5).leftEye).toEqual({ x: 305, y: 405 });
  });

  it("estimateAnchors produces a plausible centred face", () => {
    const a = estimateAnchors(800, 1000);
    const m = faceMetrics(a);
    expect(m.eyeCenter.x).toBe(400);
    expect(a.foreheadTop.y).toBeLessThan(a.leftEye.y);
    expect(a.chin.y).toBeGreaterThan(a.leftEye.y);
    expect(m.roll).toBe(0);
  });

  it("fitSize never upscales and keeps aspect ratio", () => {
    expect(fitSize(640, 480, 1280, 1280)).toMatchObject({ width: 640, height: 480 });
    expect(fitSize(4000, 3000, 1280, 1280)).toMatchObject({ width: 1280, height: 960 });
  });

  it("sample model anchors are inside the image and level-ish", () => {
    for (const m of SAMPLE_MODELS) {
      for (const p of Object.values(m.anchors)) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(m.width);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(m.height);
      }
      expect(Math.abs(faceMetrics(m.anchors).roll)).toBeLessThan(0.1);
    }
  });
});

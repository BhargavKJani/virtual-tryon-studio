import { describe, expect, it } from "vitest";
import { FaceShapeScanner, classifyFaceShape, faceRatios } from "@/lib/face-shape";

function face(o: { len: number; cheek: number; jaw: number; brow: number }) {
  const lms = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  const c = 0.5;
  lms[10] = { x: c, y: 0.5 - o.len / 2 };
  lms[152] = { x: c, y: 0.5 + o.len / 2 };
  lms[234] = { x: c - o.cheek / 2, y: 0.5 };
  lms[454] = { x: c + o.cheek / 2, y: 0.5 };
  lms[172] = { x: c - o.jaw / 2, y: 0.65 };
  lms[397] = { x: c + o.jaw / 2, y: 0.65 };
  lms[54] = { x: c - o.brow / 2, y: 0.35 };
  lms[284] = { x: c + o.brow / 2, y: 0.35 };
  return lms;
}

describe("face shape", () => {
  it("classifies the four shapes from proportions", () => {
    const shape = (o: Parameters<typeof face>[0]) => classifyFaceShape(faceRatios(face(o), 100, 100)!);
    expect(shape({ len: 0.4, cheek: 0.36, jaw: 0.26, brow: 0.26 })).toBe("round");
    expect(shape({ len: 0.48, cheek: 0.34, jaw: 0.25, brow: 0.27 })).toBe("oval");
    expect(shape({ len: 0.42, cheek: 0.35, jaw: 0.32, brow: 0.3 })).toBe("square");
    expect(shape({ len: 0.46, cheek: 0.35, jaw: 0.24, brow: 0.32 })).toBe("heart");
  });

  it("needs enough frames and ignores missing ones", () => {
    const s = new FaceShapeScanner(3);
    const r = faceRatios(face({ len: 0.48, cheek: 0.34, jaw: 0.25, brow: 0.27 }), 100, 100);
    expect(s.add(r)).toBeNull();
    expect(s.add(null)).toBeNull();
    s.add(r);
    expect(s.add(r)).toBe("oval");
    expect(faceRatios([], 1, 1)).toBeNull();
  });
});

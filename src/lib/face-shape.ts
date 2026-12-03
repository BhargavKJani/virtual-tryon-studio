import type { FaceShape } from "./products";

/** MediaPipe Face Mesh points used to measure the face. */
const IDX = { top: 10, chin: 152, cheekL: 234, cheekR: 454, jawL: 172, jawR: 397, browL: 54, browR: 284 } as const;

export interface FaceRatios {
  /** Face length ÷ cheekbone width. */
  lengthToWidth: number;
  /** Jaw width ÷ cheekbone width. */
  jawToCheek: number;
  /** Forehead width ÷ jaw width. */
  foreheadToJaw: number;
}

export function faceRatios(lms: { x: number; y: number }[], width: number, height: number): FaceRatios | null {
  if (!lms || lms.length < 455) return null;
  const d = (a: number, b: number) => Math.hypot((lms[a].x - lms[b].x) * width, (lms[a].y - lms[b].y) * height);
  const cheek = d(IDX.cheekL, IDX.cheekR);
  const jaw = d(IDX.jawL, IDX.jawR);
  if (cheek < 1 || jaw < 1) return null;
  return { lengthToWidth: d(IDX.top, IDX.chin) / cheek, jawToCheek: jaw / cheek, foreheadToJaw: d(IDX.browL, IDX.browR) / jaw };
}

/** Rule-of-thumb stylist classification from face proportions. */
export function classifyFaceShape(r: FaceRatios): FaceShape {
  if (r.foreheadToJaw >= 1.25 && r.jawToCheek < 0.8) return "heart";
  if (r.jawToCheek >= 0.86 && r.lengthToWidth < 1.3) return "square";
  if (r.lengthToWidth < 1.2) return "round";
  return "oval";
}

/** Averages ratios over frames so one blurry frame can't flip the answer. */
export class FaceShapeScanner {
  private sum = { lengthToWidth: 0, jawToCheek: 0, foreheadToJaw: 0 };
  private n = 0;
  constructor(private needed = 24) {}

  add(r: FaceRatios | null): FaceShape | null {
    if (!r || ![r.lengthToWidth, r.jawToCheek, r.foreheadToJaw].every(Number.isFinite)) return this.result();
    this.sum.lengthToWidth += r.lengthToWidth;
    this.sum.jawToCheek += r.jawToCheek;
    this.sum.foreheadToJaw += r.foreheadToJaw;
    this.n++;
    return this.result();
  }

  get progress() {
    return Math.min(1, this.n / this.needed);
  }

  result(): FaceShape | null {
    if (this.n < this.needed) return null;
    return classifyFaceShape({
      lengthToWidth: this.sum.lengthToWidth / this.n,
      jawToCheek: this.sum.jawToCheek / this.n,
      foreheadToJaw: this.sum.foreheadToJaw / this.n,
    });
  }

  reset() {
    this.sum = { lengthToWidth: 0, jawToCheek: 0, foreheadToJaw: 0 };
    this.n = 0;
  }
}

export const SHAPE_LABEL: Record<FaceShape, string> = { round: "Round", oval: "Oval", square: "Square", heart: "Heart" };

export const SHAPE_ADVICE: Record<FaceShape, string> = {
  round: "Angular frames, cat-eyes and tall crowns add definition.",
  oval: "Balanced proportions: almost every frame and hat suits you.",
  square: "Round or oval frames and soft drop earrings soften a strong jaw.",
  heart: "Bottom-heavy frames, wide brims and teardrop earrings balance a wider forehead.",
};

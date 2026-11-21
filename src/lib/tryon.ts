import type { Fit, Product } from "./products";

export interface Pt {
  x: number;
  y: number;
}

/** Face anchors in canvas pixel space. "left" means image-left. */
export interface FaceAnchors {
  leftEye: Pt;
  rightEye: Pt;
  foreheadTop: Pt;
  chin: Pt;
  leftEar: Pt;
  rightEar: Pt;
}

export interface Placement {
  cx: number;
  cy: number;
  width: number;
  height: number;
  /** Radians. */
  rotation: number;
  /** Fraction of height that sits on (cx, cy). */
  pivotY: number;
}

export interface Adjustments {
  /** Size multiplier, 1 = auto. */
  scale: number;
  /** Horizontal nudge in face-width units. */
  dx: number;
  /** Vertical nudge in face-height units. */
  dy: number;
}

export const DEFAULT_ADJUSTMENTS: Adjustments = { scale: 1, dx: 0, dy: 0 };

/** MediaPipe Face Mesh landmark indices used for anchoring. */
export const LANDMARKS = {
  eyeA: [33, 133],
  eyeB: [362, 263],
  foreheadTop: 10,
  chin: 152,
  earA: 234,
  earB: 454,
} as const;

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Convert normalized MediaPipe landmarks into pixel-space anchors.
 * When `mirror` is true the x axis is flipped (selfie view).
 */
export function anchorsFromLandmarks(
  landmarks: { x: number; y: number }[],
  width: number,
  height: number,
  mirror = false,
): FaceAnchors | null {
  if (!landmarks || landmarks.length < 455) return null;
  const p = (i: number): Pt => {
    const l = landmarks[i];
    return { x: (mirror ? 1 - l.x : l.x) * width, y: l.y * height };
  };
  let leftEye = mid(p(LANDMARKS.eyeA[0]), p(LANDMARKS.eyeA[1]));
  let rightEye = mid(p(LANDMARKS.eyeB[0]), p(LANDMARKS.eyeB[1]));
  let leftEar = p(LANDMARKS.earA);
  let rightEar = p(LANDMARKS.earB);
  if (leftEye.x > rightEye.x) {
    [leftEye, rightEye] = [rightEye, leftEye];
    [leftEar, rightEar] = [rightEar, leftEar];
  }
  return {
    leftEye,
    rightEye,
    leftEar,
    rightEar,
    foreheadTop: p(LANDMARKS.foreheadTop),
    chin: p(LANDMARKS.chin),
  };
}

export function faceMetrics(a: FaceAnchors) {
  const eyeCenter = mid(a.leftEye, a.rightEye);
  const eyeDistance = dist(a.leftEye, a.rightEye);
  const roll = Math.atan2(a.rightEye.y - a.leftEye.y, a.rightEye.x - a.leftEye.x);
  const faceWidth = dist(a.leftEar, a.rightEar);
  const faceHeight = dist(a.foreheadTop, a.chin);
  return { eyeCenter, eyeDistance, roll, faceWidth, faceHeight };
}

/** Rotate a vector by `angle` radians. */
function rotate(v: Pt, angle: number): Pt {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}

/** Compute where (and how big) to draw a product. Earrings return two placements. */
export function computePlacements(
  fit: Fit,
  anchors: FaceAnchors,
  adj: Adjustments = DEFAULT_ADJUSTMENTS,
): Placement[] {
  const m = faceMetrics(anchors);
  const reference = fit.anchor === "eyes" ? m.eyeDistance : m.faceWidth;
  const width = reference * fit.widthRatio * adj.scale;
  const height = width / fit.aspect;
  const offset = rotate(
    { x: adj.dx * m.faceWidth, y: (fit.offsetY + adj.dy) * m.faceHeight },
    m.roll,
  );
  const make = (base: Pt): Placement => ({
    cx: base.x + offset.x,
    cy: base.y + offset.y,
    width,
    height,
    rotation: m.roll,
    pivotY: fit.pivotY,
  });

  if (fit.anchor === "eyes") return [make(m.eyeCenter)];
  if (fit.anchor === "forehead") return [make(anchors.foreheadTop)];
  // Ears: earlobes sit a little below the ear landmark, along the face's vertical axis.
  // Landmarks 234/454 sit on the cheek edge, so push slightly outward towards the ear.
  const down = rotate({ x: 0, y: 0.1 * m.faceHeight }, m.roll);
  const out = rotate({ x: 0.03 * m.faceWidth, y: 0 }, m.roll);
  const lobe = (ear: Pt, side: -1 | 1): Pt => ({
    x: ear.x + down.x + out.x * side,
    y: ear.y + down.y + out.y * side,
  });
  return [make(lobe(anchors.leftEar, -1)), make(lobe(anchors.rightEar, 1))];
}

export function placementsForProduct(p: Product, anchors: FaceAnchors, adj?: Adjustments) {
  return computePlacements(p.fit, anchors, adj);
}

/** Exponential smoothing for jitter-free video tracking. alpha=1 → no smoothing. */
export function smoothAnchors(
  prev: FaceAnchors | null,
  next: FaceAnchors,
  alpha = 0.5,
): FaceAnchors {
  if (!prev) return next;
  const lerp = (a: Pt, b: Pt): Pt => ({
    x: a.x + (b.x - a.x) * alpha,
    y: a.y + (b.y - a.y) * alpha,
  });
  return {
    leftEye: lerp(prev.leftEye, next.leftEye),
    rightEye: lerp(prev.rightEye, next.rightEye),
    foreheadTop: lerp(prev.foreheadTop, next.foreheadTop),
    chin: lerp(prev.chin, next.chin),
    leftEar: lerp(prev.leftEar, next.leftEar),
    rightEar: lerp(prev.rightEar, next.rightEar),
  };
}

/** A centred best-guess face, used when detection fails on an uploaded photo. */
export function estimateAnchors(width: number, height: number): FaceAnchors {
  const cx = width / 2;
  const faceW = Math.min(width * 0.42, height * 0.34);
  const eyeY = height * 0.45;
  const eyeHalf = faceW * 0.2;
  return {
    leftEye: { x: cx - eyeHalf, y: eyeY },
    rightEye: { x: cx + eyeHalf, y: eyeY },
    foreheadTop: { x: cx, y: eyeY - faceW * 0.5 },
    chin: { x: cx, y: eyeY + faceW * 0.67 },
    leftEar: { x: cx - faceW / 2, y: eyeY + faceW * 0.1 },
    rightEar: { x: cx + faceW / 2, y: eyeY + faceW * 0.1 },
  };
}

/** Fit a source of size (sw, sh) into a box of max width, keeping aspect. */
export function fitSize(sw: number, sh: number, maxW: number, maxH: number) {
  const s = Math.min(maxW / sw, maxH / sh, 1);
  return { width: Math.round(sw * s), height: Math.round(sh * s), scale: s };
}

import type { FaceAnchors } from "./tryon";

/** Built-in illustrated model photo (public/models/sample-model.svg) and its pre-measured anchors. */
export const SAMPLE_MODELS = [
  {
    id: "ava",
    label: "Model Ava",
    src: "/models/sample-model.svg",
    width: 720,
    height: 900,
    anchors: {
      leftEye: { x: 300, y: 420 },
      rightEye: { x: 420, y: 420 },
      foreheadTop: { x: 360, y: 285 },
      chin: { x: 360, y: 625 },
      leftEar: { x: 212, y: 452 },
      rightEar: { x: 508, y: 452 },
    } satisfies FaceAnchors,
  },
  {
    id: "kai",
    label: "Model Kai",
    src: "/models/sample-model-2.svg",
    width: 720,
    height: 900,
    anchors: {
      // Head is drawn rotated -2° (see scripts/gen-art.mjs), so anchors are tilted too.
      leftEye: { x: 300, y: 428 },
      rightEye: { x: 420, y: 424 },
      foreheadTop: { x: 355, y: 291 },
      chin: { x: 367, y: 631 },
      leftEar: { x: 213, y: 463 },
      rightEar: { x: 509, y: 453 },
    } satisfies FaceAnchors,
  },
] as const;

export type SampleModel = (typeof SAMPLE_MODELS)[number];

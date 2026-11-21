"use client";

import type { FaceLandmarker } from "@mediapipe/tasks-vision";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
// WASM is copied into /public/mediapipe by scripts/copy-mediapipe.mjs (postinstall).
const WASM_BASE = "/mediapipe";

let video: Promise<FaceLandmarker> | null = null;
let image: Promise<FaceLandmarker> | null = null;

async function create(runningMode: "VIDEO" | "IMAGE"): Promise<FaceLandmarker> {
  const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
  const opts = (delegate: "GPU" | "CPU") => ({
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode,
    numFaces: 1,
  });
  try {
    return await FaceLandmarker.createFromOptions(fileset, opts("GPU"));
  } catch {
    return await FaceLandmarker.createFromOptions(fileset, opts("CPU"));
  }
}

/** Lazily loads (once) a Face Landmarker for the given running mode. */
export function getFaceLandmarker(mode: "VIDEO" | "IMAGE"): Promise<FaceLandmarker> {
  if (mode === "VIDEO") {
    video ??= create("VIDEO").catch((e) => {
      video = null;
      throw e;
    });
    return video;
  }
  image ??= create("IMAGE").catch((e) => {
    image = null;
    throw e;
  });
  return image;
}

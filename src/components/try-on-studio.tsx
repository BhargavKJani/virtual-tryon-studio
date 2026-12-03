"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaceShapeScanner, classifyFaceShape, faceRatios } from "@/lib/face-shape";
import {
  Camera,
  CameraOff,
  Download,
  ImageUp,
  Loader2,
  RotateCcw,
  ScanFace,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";
import { CATEGORIES, PRODUCTS, formatPrice, getProduct, type Category, type FaceShape } from "@/lib/products";
import {
  DEFAULT_ADJUSTMENTS,
  anchorsFromLandmarks,
  estimateAnchors,
  fitSize,
  placementsForProduct,
  smoothAnchors,
  type Adjustments,
  type FaceAnchors,
} from "@/lib/tryon";
import { SAMPLE_MODELS } from "@/lib/sample";
import { getFaceLandmarker } from "@/lib/face-landmarker";

export type Selection = Record<Category, string | null>;
export const EMPTY_SELECTION: Selection = { glasses: null, hats: null, earrings: null };

type Source =
  | { kind: "sample"; modelId: string }
  | { kind: "camera" }
  | { kind: "upload"; url: string };

type Tracking = "preset" | "loading" | "tracking" | "searching" | "estimated" | "detected";

const DRAW_ORDER: Category[] = ["earrings", "glasses", "hats"];
const MAX_SIZE = 1280;
const INITIAL_ADJ: Record<Category, Adjustments> = {
  glasses: DEFAULT_ADJUSTMENTS,
  hats: DEFAULT_ADJUSTMENTS,
  earrings: DEFAULT_ADJUSTMENTS,
};

interface Props {
  selected: Selection;
  onSelectedChange: (s: Selection) => void;
  onAddToBag?: (ids: string[]) => void;
  categories?: Category[];
  compact?: boolean;
  /** Called when the on-device scan settles on a face shape (null when the face is lost or the source changes). */
  onFaceShape?: (shape: FaceShape | null) => void;
  /** Adds an "AI review" button to each snapshot. */
  onReviewSnapshot?: (dataUrl: string) => void;
}

export function selectionWith(sel: Selection, productId: string): Selection {
  const p = getProduct(productId);
  if (!p) return sel;
  return { ...sel, [p.category]: sel[p.category] === productId ? null : productId };
}

export function TryOnStudio({ selected, onSelectedChange, onAddToBag, categories, compact, onFaceShape, onReviewSnapshot }: Props) {
  const scannerRef = useRef(new FaceShapeScanner());
  const shapeRef = useRef<FaceShape | null>(null);
  const onShapeRef = useRef(onFaceShape);
  useEffect(() => {
    onShapeRef.current = onFaceShape;
  }, [onFaceShape]);
  const reportShape = useCallback((shape: FaceShape | null) => {
    if (shape === shapeRef.current) return;
    shapeRef.current = shape;
    onShapeRef.current?.(shape);
  }, []);
  const cats = CATEGORIES.filter((c) => !categories || categories.includes(c.id));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const anchorsRef = useRef<FaceAnchors | null>(null);
  const selectedRef = useRef(selected);
  const adjRef = useRef<Record<Category, Adjustments>>(INITIAL_ADJ);
  const overlayCache = useRef(new Map<string, HTMLImageElement>());
  const landmarkerRef = useRef<Awaited<ReturnType<typeof getFaceLandmarker>> | null>(null);
  const lastVideoTime = useRef(-1);
  const showGuidesRef = useRef(false);
  const trackRef = useRef<Tracking>("preset");

  const [source, setSource] = useState<Source>({ kind: "sample", modelId: SAMPLE_MODELS[0].id });
  const [tracking, setTracking] = useState<Tracking>("preset");
  const [notice, setNotice] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState<Category>(cats[0]?.id ?? "glasses");
  const [adjustments, setAdjustments] = useState(INITIAL_ADJ);
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [showGuides, setShowGuides] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    adjRef.current = adjustments;
  }, [adjustments]);
  useEffect(() => {
    showGuidesRef.current = showGuides;
  }, [showGuides]);

  const overlay = useCallback((src: string) => {
    let img = overlayCache.current.get(src);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.src = src;
      overlayCache.current.set(src, img);
    }
    return img;
  }, []);

  // Preload all product art so switching is instant.
  useEffect(() => {
    PRODUCTS.forEach((p) => overlay(p.image));
  }, [overlay]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  // A new source means a new face: restart the shape scan.
  useEffect(() => {
    scannerRef.current.reset();
    reportShape(null);
  }, [source, reportShape]);

  // Load the still image for sample / upload sources and resolve anchors.
  useEffect(() => {
    if (source.kind === "camera") return;
    let cancelled = false;
    const img = new Image();
    const sample = source.kind === "sample" ? SAMPLE_MODELS.find((m) => m.id === source.modelId) : null;
    img.src = sample ? sample.src : (source as { url: string }).url;
    img.onload = async () => {
      if (cancelled) return;
      sourceImgRef.current = img;
      const { width, height } = fitSize(img.naturalWidth || 720, img.naturalHeight || 900, MAX_SIZE, MAX_SIZE);
      if (sample) {
        const s = width / sample.width;
        const a = sample.anchors;
        const scale = (p: { x: number; y: number }) => ({ x: p.x * s, y: p.y * s });
        anchorsRef.current = {
          leftEye: scale(a.leftEye),
          rightEye: scale(a.rightEye),
          foreheadTop: scale(a.foreheadTop),
          chin: scale(a.chin),
          leftEar: scale(a.leftEar),
          rightEar: scale(a.rightEar),
        };
        setTracking("preset");
        return;
      }
      anchorsRef.current = estimateAnchors(width, height);
      setTracking("loading");
      try {
        const lm = await getFaceLandmarker("IMAGE");
        if (cancelled) return;
        const res = lm.detect(img);
        const anchors = res.faceLandmarks[0] && anchorsFromLandmarks(res.faceLandmarks[0], width, height);
        if (anchors) {
          anchorsRef.current = anchors;
          const ratios = faceRatios(res.faceLandmarks[0], width, height);
          reportShape(ratios ? classifyFaceShape(ratios) : null);
          setTracking("detected");
          setNotice(null);
        } else {
          setTracking("estimated");
          setNotice("No face found. Products are centred, so use the sliders to line them up.");
        }
      } catch {
        if (cancelled) return;
        setTracking("estimated");
        setNotice("Face tracking couldn't load (offline?). Use the sliders to position products.");
      }
    };
    img.onerror = () => !cancelled && setNotice("That image couldn't be loaded.");
    return () => {
      cancelled = true;
    };
  }, [source]);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice("This browser has no camera access, so we're showing the sample model.");
      return;
    }
    setStarting(true);
    setNotice(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
      anchorsRef.current = null;
      setSource({ kind: "camera" });
      setTracking("loading");
      try {
        landmarkerRef.current = await getFaceLandmarker("VIDEO");
        setTracking("searching");
      } catch {
        setNotice("Face tracking couldn't load (offline?). Showing the camera without tracking.");
        anchorsRef.current = estimateAnchors(v.videoWidth, v.videoHeight);
        setTracking("estimated");
      }
    } catch {
      stopCamera();
      setNotice("Camera unavailable or permission denied, so we're showing the sample model instead.");
      setSource({ kind: "sample", modelId: SAMPLE_MODELS[0].id });
    } finally {
      setStarting(false);
    }
  }, [stopCamera]);

  const pickSample = (modelId: string) => {
    stopCamera();
    setNotice(null);
    setSource({ kind: "sample", modelId });
  };

  const onUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose an image file.");
      return;
    }
    stopCamera();
    setNotice(null);
    setSource({ kind: "upload", url: URL.createObjectURL(file) });
  };

  // Render loop.
  useEffect(() => {
    let raf = 0;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const isCamera = source.kind === "camera";

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const media: CanvasImageSource | null = isCamera ? videoRef.current : sourceImgRef.current;
      let sw = 0;
      let sh = 0;
      if (isCamera) {
        const v = videoRef.current;
        if (!v || v.readyState < 2) return;
        sw = v.videoWidth;
        sh = v.videoHeight;
      } else {
        const img = sourceImgRef.current;
        if (!img || !img.complete || !img.naturalWidth) return;
        sw = img.naturalWidth;
        sh = img.naturalHeight;
      }
      const { width, height } = fitSize(sw, sh, MAX_SIZE, MAX_SIZE);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      if (isCamera && landmarkerRef.current && videoRef.current) {
        const v = videoRef.current;
        if (v.currentTime !== lastVideoTime.current) {
          lastVideoTime.current = v.currentTime;
          try {
            const res = landmarkerRef.current.detectForVideo(v, performance.now());
            const next = res.faceLandmarks[0] && anchorsFromLandmarks(res.faceLandmarks[0], width, height, true);
            if (next) {
              reportShape(scannerRef.current.add(faceRatios(res.faceLandmarks[0], width, height)));
              anchorsRef.current = smoothAnchors(anchorsRef.current, next, 0.55);
              if (trackRef.current !== "tracking") { trackRef.current = "tracking"; setTracking("tracking"); }
            } else {
              anchorsRef.current = null;
              if (trackRef.current !== "searching") { trackRef.current = "searching"; setTracking("searching"); }
            }
          } catch {
            /* skip frame */
          }
        }
      }

      ctx.save();
      if (isCamera) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(media!, 0, 0, width, height);
      ctx.restore();

      const anchors = anchorsRef.current;
      let drawn = 0;
      if (anchors) {
        for (const cat of DRAW_ORDER) {
          const id = selectedRef.current[cat];
          const product = id ? getProduct(id) : undefined;
          if (!product) continue;
          const img = overlay(product.image);
          if (!img.complete || !img.naturalWidth) continue;
          for (const pl of placementsForProduct(product, anchors, adjRef.current[cat])) {
            ctx.save();
            ctx.translate(pl.cx, pl.cy);
            ctx.rotate(pl.rotation);
            ctx.shadowColor = "rgba(0,0,0,0.35)";
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.drawImage(img, -pl.width / 2, -pl.height * pl.pivotY, pl.width, pl.height);
            ctx.restore();
            drawn++;
          }
        }
        if (showGuidesRef.current) {
          ctx.fillStyle = "#22d3ee";
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 10;
          for (const p of Object.values(anchors)) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(3, width / 220), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
      }
      canvas.dataset.overlays = String(drawn);
      canvas.dataset.ready = "true";
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [source, overlay]);

  const snapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.width) return;
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const c = out.getContext("2d")!;
    c.drawImage(canvas, 0, 0);
    const pad = Math.round(canvas.width * 0.025);
    const fs = Math.max(12, Math.round(canvas.width * 0.022));
    c.font = `600 ${fs}px system-ui, sans-serif`;
    c.textAlign = "right";
    c.fillStyle = "rgba(255,255,255,0.85)";
    c.shadowColor = "rgba(0,0,0,0.6)";
    c.shadowBlur = 6;
    c.fillText("✦ Neon Atelier · Virtual Try-On", canvas.width - pad, canvas.height - pad);
    const url = out.toDataURL("image/png");
    setSnapshots((s) => [url, ...s].slice(0, 6));
  };

  const setAdj = (patch: Partial<Adjustments>) =>
    setAdjustments((a) => ({ ...a, [activeCat]: { ...a[activeCat], ...patch } }));

  const lookIds = Object.values(selected).filter(Boolean) as string[];
  const lookTotal = lookIds.reduce((s, id) => s + (getProduct(id)?.price ?? 0), 0);
  const adj = adjustments[activeCat];

  const trackingLabel: Record<Tracking, string> = {
    preset: "Sample model · pre-mapped",
    loading: "Loading face tracker…",
    tracking: "Tracking face",
    searching: "Looking for a face…",
    estimated: "Manual fit",
    detected: "Face detected",
  };

  return (
    <div className={`grid gap-5 ${compact ? "" : "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"}`}>
      {/* Stage */}
      <div className="flex flex-col gap-3">
        <div className="glass neon-border relative overflow-hidden rounded-3xl p-2">
          <div className="relative overflow-hidden rounded-2xl bg-black/50">
            <canvas
              ref={canvasRef}
              data-testid="tryon-canvas"
              data-source={source.kind}
              className="mx-auto block h-auto max-h-[62vh] w-full object-contain"
              aria-label="Virtual try-on preview"
            />
            <video ref={videoRef} playsInline muted className="hidden" />
            <div className="scanline" aria-hidden />
            <Corners />
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-xs backdrop-blur">
              <span
                className={`h-2 w-2 rounded-full ${tracking === "searching" || tracking === "loading" ? "bg-amber-400" : "bg-emerald-400"} animate-pulse`}
              />
              <span data-testid="tracking-status">{trackingLabel[tracking]}</span>
            </div>
          </div>
        </div>

        {notice && (
          <p role="alert" data-testid="notice" className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
            {notice}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {source.kind === "camera" ? (
            <button className="btn btn-ghost" onClick={() => pickSample(SAMPLE_MODELS[0].id)}>
              <CameraOff size={16} /> Stop camera
            </button>
          ) : (
            <button className="btn btn-primary animate-pulse-ring" onClick={startCamera} disabled={starting} data-testid="start-camera">
              {starting ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />} Live camera
            </button>
          )}
          <label className="btn btn-ghost cursor-pointer">
            <ImageUp size={16} /> Upload photo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              data-testid="upload-input"
              onChange={(e) => onUpload(e.target.files?.[0])}
            />
          </label>
          {SAMPLE_MODELS.map((m) => (
            <button
              key={m.id}
              className={`btn btn-ghost ${source.kind === "sample" && source.modelId === m.id ? "!border-cyan-400/70 !bg-cyan-400/10" : ""}`}
              onClick={() => pickSample(m.id)}
              data-testid={`sample-${m.id}`}
            >
              <UserRound size={16} /> {m.label}
            </button>
          ))}
          <button className="btn btn-ghost ml-auto" onClick={snapshot} data-testid="snapshot">
            <Sparkles size={16} /> Snapshot
          </button>
        </div>

        {snapshots.length > 0 && (
          <div className="glass rounded-2xl p-3" data-testid="snapshots">
            <p className="mb-2 text-xs uppercase tracking-widest text-white/50">Your looks</p>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {snapshots.map((s, i) => (
                <div key={s.slice(-40) + i} className="relative shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s} alt={`Snapshot ${i + 1}`} className="h-28 rounded-lg ring-1 ring-white/15" />
                  {onReviewSnapshot && (
                    <button
                      type="button"
                      onClick={() => onReviewSnapshot(s)}
                      className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-fuchsia-500 px-2 py-1 text-[11px] font-semibold text-white"
                      data-testid="review-snapshot"
                    >
                      <Sparkles size={12} /> AI review
                    </button>
                  )}
                  <a
                    href={s}
                    download={`neon-atelier-look-${snapshots.length - i}.png`}
                    className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-cyan-400 text-[#05040d]"
                    aria-label="Download snapshot"
                    data-testid="download-snapshot"
                  >
                    <Download size={14} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div className="glass rounded-3xl p-4">
          <div className="mb-3 flex gap-1 rounded-full bg-white/5 p-1" role="tablist">
            {cats.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={activeCat === c.id}
                onClick={() => setActiveCat(c.id)}
                className={`flex-1 rounded-full px-3 py-1.5 text-sm transition ${activeCat === c.id ? "bg-gradient-to-r from-cyan-400/80 to-violet-400/80 text-[#05040d] font-semibold" : "text-white/70 hover:text-white"}`}
                data-testid={`tab-${c.id}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
            {PRODUCTS.filter((p) => p.category === activeCat).map((p) => {
              const on = selected[p.category] === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => onSelectedChange(selectionWith(selected, p.id))}
                  aria-pressed={on}
                  data-testid={`tryon-product-${p.id}`}
                  className={`group flex flex-col items-center gap-1 rounded-2xl border p-2 text-center transition ${on ? "border-cyan-400/80 bg-cyan-400/10 shadow-[0_0_20px_-6px_rgb(34_211_238/0.8)]" : "border-white/10 bg-white/[0.03] hover:border-white/30"}`}
                >
                  <span className="grid h-14 w-full place-items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className={`${p.category === "earrings" ? "h-12" : "max-h-12 w-full"} object-contain transition-transform group-hover:scale-110`} />
                  </span>
                  <span className="line-clamp-1 text-[11px] font-medium">{p.name}</span>
                  <span className="text-[11px] text-cyan-300">{formatPrice(p.price)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass rounded-3xl p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">Fine-tune fit · {cats.find((c) => c.id === activeCat)?.label}</p>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 text-xs text-white/60">
                <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} />
                <ScanFace size={14} /> Anchors
              </label>
              <button className="btn btn-ghost !p-1.5" onClick={() => setAdj(DEFAULT_ADJUSTMENTS)} aria-label="Reset fit">
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
          <Slider label="Size" min={0.6} max={1.6} step={0.02} value={adj.scale} onChange={(v) => setAdj({ scale: v })} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="Up / down" min={-0.3} max={0.3} step={0.01} value={adj.dy} onChange={(v) => setAdj({ dy: v })} />
          <Slider label="Left / right" min={-0.3} max={0.3} step={0.01} value={adj.dx} onChange={(v) => setAdj({ dx: v })} />
        </div>

        <div className="glass rounded-3xl p-4" data-testid="current-look">
          <p className="mb-2 text-sm font-semibold">Current look</p>
          {lookIds.length === 0 ? (
            <p className="text-sm text-white/50">Pick a product to see it on the mirror.</p>
          ) : (
            <ul className="mb-3 space-y-1 text-sm">
              {lookIds.map((id) => {
                const p = getProduct(id)!;
                return (
                  <li key={id} className="flex justify-between">
                    <span>{p.name}</span>
                    <span className="text-white/60">{formatPrice(p.price)}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {onAddToBag && (
            <button
              className="btn btn-primary w-full"
              disabled={!lookIds.length}
              onClick={() => onAddToBag(lookIds)}
              data-testid="add-look"
            >
              <ShoppingBag size={16} /> Add look to bag {lookIds.length > 0 && `· ${formatPrice(lookTotal)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format = (v) => v.toFixed(2),
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format?: (v: number) => string;
}) {
  return (
    <label className="mb-2 block text-xs text-white/70">
      <span className="flex justify-between">
        {label}
        <span className="font-mono text-white/50">{format(value)}</span>
      </span>
      <input type="range" className="w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Corners() {
  const c = "absolute h-6 w-6 border-cyan-300/80";
  return (
    <div className="pointer-events-none absolute inset-3" aria-hidden>
      <span className={`${c} left-0 top-0 border-l-2 border-t-2 rounded-tl-lg`} />
      <span className={`${c} right-0 top-0 border-r-2 border-t-2 rounded-tr-lg`} />
      <span className={`${c} bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg`} />
      <span className={`${c} bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg`} />
    </div>
  );
}

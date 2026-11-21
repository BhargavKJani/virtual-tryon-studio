"use client";

import { useEffect, useState } from "react";

// Static composite of the sample model with pre-computed overlay positions (percent of a 720x900 frame).
const GLASSES = ["/products/nova-aviator.svg", "/products/synth-visor.svg", "/products/kitsune-cateye.svg", "/products/halo-round.svg"];

export function HeroMirror() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % GLASSES.length), 2200);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="relative mx-auto w-full max-w-sm animate-float">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-cyan-400/30 via-violet-500/20 to-fuchsia-500/30 blur-2xl" />
      <div className="glass neon-border relative overflow-hidden rounded-[2rem] p-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem]">
          {/* eslint-disable @next/next/no-img-element */}
          <img src="/models/sample-model.svg" alt="Illustrated model wearing virtual accessories" className="absolute inset-0 h-full w-full" />
          <img src="/products/orbit-beanie.svg" alt="" className="absolute" style={{ left: "22.9%", top: "7.4%", width: "54.3%" }} />
          <img src="/products/lumen-hoops.svg" alt="" className="absolute" style={{ left: "26.2%", top: "53.6%", width: "6.6%" }} />
          <img src="/products/lumen-hoops.svg" alt="" className="absolute" style={{ left: "67.3%", top: "53.6%", width: "6.6%" }} />
          {GLASSES.map((g, n) => (
            <img
              key={g}
              src={g}
              alt=""
              className="absolute transition-all duration-700"
              style={{ left: "30.8%", top: "41.3%", width: "38.3%", opacity: n === i ? 1 : 0, transform: n === i ? "scale(1)" : "scale(0.9)" }}
            />
          ))}
          {/* eslint-enable @next/next/no-img-element */}
          <div className="scanline" />
        </div>
        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-xl bg-black/55 px-3 py-2 text-xs backdrop-blur">
          <span className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> 478 landmarks tracked</span>
          <span className="font-mono text-cyan-300">60 fps</span>
        </div>
      </div>
    </div>
  );
}

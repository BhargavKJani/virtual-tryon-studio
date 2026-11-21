// Generates the original SVG product art and illustrated sample models.
// Run: node scripts/gen-art.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = (dir, name, svg) => {
  const d = join(root, "public", dir);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, name), svg.trim() + "\n");
};
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/* ---------- Glasses: 400x140, lens centres at (110,70) and (290,70) ---------- */
out(
  "products",
  "nova-aviator.svg",
  svg(400, 140, `
<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7ab6" stop-opacity=".85"/><stop offset="1" stop-color="#ffb347" stop-opacity=".55"/></linearGradient>
<linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#ffe29a"/><stop offset=".5" stop-color="#d4a017"/><stop offset="1" stop-color="#ffe29a"/></linearGradient></defs>
<path d="M40 40 Q110 22 165 42 Q175 88 140 112 Q100 128 70 108 Q38 84 40 40Z" fill="url(#t)" stroke="url(#g)" stroke-width="6"/>
<path d="M360 40 Q290 22 235 42 Q225 88 260 112 Q300 128 330 108 Q362 84 360 40Z" fill="url(#t)" stroke="url(#g)" stroke-width="6"/>
<path d="M165 46 Q200 30 235 46" fill="none" stroke="url(#g)" stroke-width="6"/>
<path d="M150 38 Q200 26 250 38" fill="none" stroke="url(#g)" stroke-width="4"/>
<path d="M40 44 L4 50" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/><path d="M360 44 L396 50" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/>
<path d="M60 50 Q80 40 100 44" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M255 50 Q275 40 295 44" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>`),
);

out(
  "products",
  "halo-round.svg",
  svg(400, 140, `
<defs><radialGradient id="l" cx=".35" cy=".35"><stop offset="0" stop-color="#e0f7ff" stop-opacity=".35"/><stop offset="1" stop-color="#a5b4fc" stop-opacity=".15"/></radialGradient></defs>
<circle cx="110" cy="70" r="56" fill="url(#l)" stroke="#d1d5db" stroke-width="5"/>
<circle cx="290" cy="70" r="56" fill="url(#l)" stroke="#d1d5db" stroke-width="5"/>
<path d="M166 66 Q200 48 234 66" fill="none" stroke="#d1d5db" stroke-width="5"/>
<path d="M54 62 L6 56" stroke="#d1d5db" stroke-width="5" stroke-linecap="round"/><path d="M346 62 L394 56" stroke="#d1d5db" stroke-width="5" stroke-linecap="round"/>
<path d="M80 42 Q95 32 112 34" stroke="#fff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M260 42 Q275 32 292 34" stroke="#fff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/>`),
);

out(
  "products",
  "kitsune-cateye.svg",
  svg(400, 140, `
<defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#ff2bd6"/><stop offset="1" stop-color="#a21caf"/></linearGradient>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1033" stop-opacity=".85"/><stop offset="1" stop-color="#5b21b6" stop-opacity=".55"/></linearGradient></defs>
<path d="M22 30 Q100 32 168 52 Q170 100 128 112 Q78 120 52 92 Q36 70 22 30Z" fill="url(#t)" stroke="url(#f)" stroke-width="10" stroke-linejoin="round"/>
<path d="M378 30 Q300 32 232 52 Q230 100 272 112 Q322 120 348 92 Q364 70 378 30Z" fill="url(#t)" stroke="url(#f)" stroke-width="10" stroke-linejoin="round"/>
<path d="M168 58 Q200 44 232 58" fill="none" stroke="url(#f)" stroke-width="9"/>
<circle cx="30" cy="34" r="5" fill="#fff"/><circle cx="370" cy="34" r="5" fill="#fff"/>
<path d="M70 58 Q92 50 112 54" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M250 58 Q272 50 292 54" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>`),
);

out(
  "products",
  "synth-visor.svg",
  svg(400, 140, `
<defs><linearGradient id="h" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".85"/><stop offset=".5" stop-color="#818cf8" stop-opacity=".75"/><stop offset="1" stop-color="#e879f9" stop-opacity=".85"/></linearGradient>
<filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path d="M14 46 Q200 18 386 46 L372 96 Q300 120 228 104 Q200 92 172 104 Q100 120 28 96Z" fill="url(#h)" stroke="#e0f2fe" stroke-width="4" filter="url(#glow)"/>
<path d="M30 52 Q200 30 370 52" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none"/>
<path d="M40 78 L360 78" stroke="#0ff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 8"/>`),
);

out(
  "products",
  "pixel-square.svg",
  svg(400, 140, `
<defs><linearGradient id="l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#94a3b8" stop-opacity=".25"/><stop offset="1" stop-color="#0f172a" stop-opacity=".2"/></linearGradient></defs>
<rect x="38" y="28" width="144" height="88" rx="12" fill="url(#l)" stroke="#111827" stroke-width="14"/>
<rect x="218" y="28" width="144" height="88" rx="12" fill="url(#l)" stroke="#111827" stroke-width="14"/>
<path d="M182 56 Q200 46 218 56" fill="none" stroke="#111827" stroke-width="12"/>
<path d="M38 40 L4 46" stroke="#111827" stroke-width="10" stroke-linecap="round"/><path d="M362 40 L396 46" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
<rect x="44" y="31" width="40" height="5" rx="2" fill="#38bdf8" opacity=".8"/><rect x="224" y="31" width="40" height="5" rx="2" fill="#38bdf8" opacity=".8"/>`),
);

/* ---------- Hats: 400x300, brim/band bottom at y≈258 (pivotY .86) ---------- */
out(
  "products",
  "orbit-beanie.svg",
  svg(400, 300, `
<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#4c1d95"/></linearGradient>
<pattern id="rib" width="18" height="300" patternUnits="userSpaceOnUse"><rect width="9" height="300" fill="#000" opacity=".12"/></pattern></defs>
<circle cx="200" cy="34" r="26" fill="#c4b5fd"/>
<path d="M44 220 Q40 60 200 54 Q360 60 356 220Z" fill="url(#k)"/>
<path d="M44 220 Q40 60 200 54 Q360 60 356 220Z" fill="url(#rib)"/>
<rect x="30" y="196" width="340" height="70" rx="22" fill="#5b21b6"/>
<rect x="30" y="196" width="340" height="70" rx="22" fill="url(#rib)"/>
<rect x="30" y="222" width="340" height="12" fill="#22d3ee" opacity=".9"/>`),
);

out(
  "products",
  "drift-fedora.svg",
  svg(400, 300, `
<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#1f2937"/></linearGradient></defs>
<ellipse cx="200" cy="246" rx="196" ry="34" fill="#111827"/>
<path d="M96 238 Q90 120 120 86 Q160 62 200 92 Q240 62 280 86 Q310 120 304 238Z" fill="url(#c)"/>
<path d="M150 80 Q200 110 250 80" stroke="#111827" stroke-width="6" fill="none" opacity=".6"/>
<rect x="94" y="196" width="212" height="34" fill="#0d9488"/>
<rect x="94" y="196" width="212" height="6" fill="#5eead4" opacity=".8"/>
<ellipse cx="200" cy="252" rx="150" ry="14" fill="#000" opacity=".25"/>`),
);

out(
  "products",
  "vector-cap.svg",
  svg(400, 300, `
<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
<linearGradient id="h" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs>
<path d="M60 236 Q52 80 200 70 Q348 80 340 236Z" fill="url(#c)"/>
<path d="M200 70 L200 236 M130 84 Q112 160 120 236 M270 84 Q288 160 280 236" stroke="#60a5fa" stroke-opacity=".35" stroke-width="3" fill="none"/>
<circle cx="200" cy="72" r="9" fill="#60a5fa"/>
<path d="M40 232 Q200 210 360 232 Q380 262 200 268 Q20 262 40 232Z" fill="url(#h)"/>
<path d="M158 150 L200 118 L242 150 L200 182Z" fill="none" stroke="#22d3ee" stroke-width="5"/>`),
);

out(
  "products",
  "muse-beret.svg",
  svg(400, 300, `
<defs><radialGradient id="b" cx=".4" cy=".35"><stop offset="0" stop-color="#e11d48"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient></defs>
<g transform="rotate(-8 200 200)">
<ellipse cx="190" cy="170" rx="186" ry="82" fill="url(#b)"/>
<path d="M86 210 Q200 270 314 210 L306 248 Q200 280 94 248Z" fill="#881337"/>
<path d="M190 88 L196 64" stroke="#881337" stroke-width="10" stroke-linecap="round"/>
<path d="M60 150 Q190 110 320 150" stroke="#fda4af" stroke-opacity=".35" stroke-width="6" fill="none"/>
</g>`),
);

/* ---------- Earrings: 60x160, hook at top centre ---------- */
out(
  "products",
  "lumen-hoops.svg",
  svg(60, 160, `
<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#d97706"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>
<circle cx="30" cy="6" r="5" fill="#fde68a"/>
<circle cx="30" cy="46" r="26" fill="none" stroke="url(#g)" stroke-width="7"/>`),
);

out(
  "products",
  "quasar-studs.svg",
  svg(60, 160, `
<defs><radialGradient id="c"><stop offset="0" stop-color="#ecfeff"/><stop offset="1" stop-color="#06b6d4"/></radialGradient></defs>
<path d="M30 2 L36 14 L50 16 L39 25 L42 39 L30 32 L18 39 L21 25 L10 16 L24 14Z" fill="url(#c)" stroke="#a5f3fc" stroke-width="1.5"/>`),
);

out(
  "products",
  "comet-drops.svg",
  svg(60, 160, `
<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>
<circle cx="30" cy="6" r="5" fill="#f9a8d4"/>
<path d="M30 10 L30 70" stroke="#f9a8d4" stroke-width="3"/>
<circle cx="30" cy="42" r="5" fill="#e879f9"/>
<path d="M30 72 Q52 110 30 156 Q8 110 30 72Z" fill="url(#d)"/>
<path d="M26 92 Q22 110 27 128" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none"/>`),
);

out(
  "products",
  "prism-cuffs.svg",
  svg(60, 160, `
<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67e8f9"/><stop offset=".5" stop-color="#c4b5fd"/><stop offset="1" stop-color="#f0abfc"/></linearGradient></defs>
<circle cx="30" cy="6" r="5" fill="#e0e7ff"/>
<path d="M30 10 L30 34" stroke="#e0e7ff" stroke-width="3"/>
<path d="M30 34 L52 70 L30 110 L8 70Z" fill="url(#p)" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>
<path d="M30 34 L30 110 M8 70 L52 70" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`),
);

/* ---------- Illustrated sample models: 720x900 ---------- */
function model({ skin, skinShade, hair, bg1, bg2, shirt, lips, rotate = 0, dy = 0, longHair = false }) {
  const t = `translate(0 ${dy}) rotate(${rotate} 360 ${430 - dy})`;
  return svg(720, 900, `
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient>
<radialGradient id="sk" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${skinShade}"/></radialGradient>
<radialGradient id="glow" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="720" height="900" fill="url(#bg)"/>
<circle cx="360" cy="420" r="330" fill="url(#glow)"/>
<path d="M120 900 Q130 720 360 700 Q590 720 600 900Z" fill="${shirt}"/>
<rect x="315" y="600" width="90" height="120" rx="40" fill="${skinShade}"/>
<g transform="${t}">
${longHair ? `<path d="M196 430 Q190 250 360 245 Q530 250 524 430 L540 640 Q470 600 470 470 L250 470 Q250 600 180 640Z" fill="${hair}"/>` : ""}
<ellipse cx="214" cy="455" rx="20" ry="38" fill="${skinShade}"/>
<ellipse cx="506" cy="455" rx="20" ry="38" fill="${skinShade}"/>
<ellipse cx="360" cy="450" rx="150" ry="180" fill="url(#sk)"/>
<path d="M210 400 Q200 250 360 256 Q520 250 510 400 Q490 300 360 300 Q230 300 210 400Z" fill="${hair}"/>
<path d="M262 382 Q300 368 336 380" stroke="${hair}" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M384 380 Q420 368 458 382" stroke="${hair}" stroke-width="9" fill="none" stroke-linecap="round"/>
<ellipse cx="300" cy="420" rx="24" ry="13" fill="#fff"/><circle cx="300" cy="420" r="10" fill="#3b2a20"/><circle cx="304" cy="416" r="3" fill="#fff"/>
<ellipse cx="420" cy="420" rx="24" ry="13" fill="#fff"/><circle cx="420" cy="420" r="10" fill="#3b2a20"/><circle cx="424" cy="416" r="3" fill="#fff"/>
<path d="M360 430 Q352 480 342 500 Q360 512 378 500" stroke="${skinShade}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M318 548 Q360 572 402 548 Q360 562 318 548Z" fill="${lips}"/>
<ellipse cx="270" cy="500" rx="26" ry="14" fill="#f472b6" opacity=".18"/><ellipse cx="450" cy="500" rx="26" ry="14" fill="#f472b6" opacity=".18"/>
</g>`);
}

out(
  "models",
  "sample-model.svg",
  model({ skin: "#f5c9a6", skinShade: "#d9a07b", hair: "#2b1d16", bg1: "#1e1b4b", bg2: "#0e7490", shirt: "#312e81", lips: "#c2416b" }),
);
out(
  "models",
  "sample-model-2.svg",
  model({ skin: "#b9825c", skinShade: "#8f5d3d", hair: "#120c0a", bg1: "#3b0764", bg2: "#be185d", shirt: "#0f172a", lips: "#7f1d1d", rotate: -2, dy: 6 }),
);

console.log("Art generated.");

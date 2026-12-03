<p align="center">
  <img src="docs/banner.svg" alt="Virtual Try-On Studio" width="100%" />
</p>

<p align="center">
  <a href="https://virtual-tryon-studio-murex.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/%F0%9F%9A%80%20Live%20demo-Open%20app-ff2d95?style=for-the-badge"></a>
  <br/><a href="https://virtual-tryon-studio-murex.vercel.app">virtual-tryon-studio-murex.vercel.app</a>
</p>

<p align="center">
  <a href="https://github.com/BhargavKJani/virtual-tryon-studio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/BhargavKJani/virtual-tryon-studio/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="MediaPipe" src="https://img.shields.io/badge/MediaPipe-Face%20Landmarker-0097a7?logo=google&logoColor=white" />
  <img alt="Claude" src="https://img.shields.io/badge/AI-Claude%20Haiku%205.5-d97757" />
  <img alt="Vitest" src="https://img.shields.io/badge/unit-39%20passing-6e9f18?logo=vitest&logoColor=white" />
  <img alt="Playwright" src="https://img.shields.io/badge/e2e-9%20passing-2ead33?logo=playwright&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-a78bfa" />
</p>

<p align="center"><b>Try it on, before you buy it.</b><br/>
A demo fashion storefront where shoppers try glasses, hats and earrings on <b>live through their webcam</b>, all in the browser. Faces are tracked with MediaPipe Face Landmarker, an <b>AI stylist</b> powered by Claude picks the pieces, and the whole mirror ships as an <b>embeddable widget and Shopify plugin</b> for brands.</p>

<p align="center">
  <img src="docs/demo.gif" alt="Demo: mixing a look on the virtual mirror, taking a snapshot and adding it to the bag" width="88%" />
</p>

---

## ✨ Features

| | |
|---|---|
| 🪞 **Live AR mirror** | Webcam feed + MediaPipe Face Landmarker (478 landmarks) runs on-device. Products are anchored to the eyes, forehead and earlobes, follow head roll, and are smoothed against jitter. |
| 🖼️ **Photo upload fallback** | No webcam? Upload a selfie. The face is detected in the still image; if detection fails, products are centred and you fit them with sliders. |
| 🧑‍🎨 **Sample models** | Two illustrated, pre-mapped models make the store usable on any device with zero permissions. This is also what the e2e tests use. |
| 🎛️ **Mix & fine-tune** | One item per category (glasses, hats, earrings), with size / up-down / left-right sliders and an anchor debug overlay. |
| 📸 **Snapshot & download** | Capture a watermarked PNG of your look into a gallery and download it. |
| 🛍️ **Catalogue & bag** | 13 original SVG products, filters, search, sort, a persistent cart drawer with free-shipping progress, tax and a demo checkout. |
| 🔍 **Face-shape scan** | Forehead, cheekbone, jaw and face-length ratios from the 478 landmarks, averaged over frames, classify round / oval / square / heart on-device. Feeds the stylist. |
| ⭐ **AI look review** | Snapshot → Claude vision scores the look 1–10, lists what works, suggests tweaks and swaps from the catalogue. |
| ₹ **UPI plans** | Free 3 AI styling sessions, then ₹9/day or ₹49/month via Razorpay with Google sign-in (shared billing kit). |
| 🤖 **AI stylist "Lumi"** | Chat that recommends products from the live catalogue based on face shape, occasion and budget. Uses **Claude (`claude-haiku-5-5`)** server-side and falls back to a deterministic **demo stylist** when no API key is set. "Try it" puts a pick straight onto the mirror. |
| 🏢 **For brands (B2B)** | Pricing tiers with monthly/annual toggle, ROI calculator, a live **embed-snippet builder** (script tag + Shopify Liquid) with a real widget preview, and a working `public/widget.js`. |
| 🌌 **Futuristic UI** | Dark neon + glassmorphism, aurora background, scanline HUD, shimmering gradient type, smooth entrance animations, fully responsive, `prefers-reduced-motion` aware. |

## 📷 Screenshots

| Home | Virtual mirror |
|---|---|
| ![Home](docs/home.png) | ![Try-on](docs/try-on.png) |
| **AI stylist (demo mode)** | **Catalogue** |
| ![Stylist](docs/stylist.png) | ![Shop](docs/shop.png) |
| **For brands: embed builder with live widget** | **Pricing** |
| ![Embed builder](docs/embed-builder.png) | ![Pricing](docs/pricing.png) |

<p align="center"><img src="docs/mobile.png" alt="Mobile" width="280" /></p>

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (client)"]
    UI["Next.js App Router pages<br/>/ · /shop · /try-on · /brands · /checkout"]
    Studio["TryOnStudio<br/>canvas render loop"]
    Src{{"Source"}}
    Cam["Webcam<br/>getUserMedia"]
    Up["Uploaded photo"]
    Sample["Sample model<br/>pre-mapped anchors"]
    MP["MediaPipe Face Landmarker<br/>(WASM, self-hosted)"]
    Math["lib/tryon.ts<br/>landmarks → anchors → placements"]
    Cart["CartProvider<br/>localStorage"]
    Chat["StylistChat"]
    UI --> Studio --> Src
    Src --> Cam & Up --> MP --> Math
    Src --> Sample --> Math
    Math --> Studio
    Studio -- "Add look" --> Cart
    Chat -- "Try it" --> Studio
  end
  subgraph Server["Next.js server"]
    API["/api/chat route"]
    Mock["Demo stylist<br/>(rules-based)"]
  end
  Claude[("Claude API<br/>claude-sonnet-5-5")]
  Chat -- "POST messages" --> API
  API -- "ANTHROPIC_API_KEY set" --> Claude
  API -- "no key / error" --> Mock
  Store["Merchant store"] -- "widget.js → iframe /embed" --> Studio
```

**How the fit works:** for each frame, landmark pairs (eye corners 33/133 and 362/263, forehead 10, chin 152, cheek-edge 234/454) are converted to pixel-space anchors. Each product declares a `fit` (anchor, width ratio relative to eye distance or face width, aspect, pivot, offset). `computePlacements()` returns position, size and rotation (head roll), and the canvas draws the SVG art there. Earrings return two placements. The webcam view is mirrored, and anchors are re-sorted so left/right stay correct.

## 🧰 Tech stack

- **Framework:** Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- **Styling:** Tailwind CSS 4, custom glass/neon utilities, Geist + Orbitron fonts, lucide-react icons
- **Computer vision:** `@mediapipe/tasks-vision` Face Landmarker (GPU with CPU fallback); WASM copied to `public/mediapipe` on install
- **AI:** `@anthropic-ai/sdk` → `claude-sonnet-5-5`, structured `PRODUCTS:` line parsed into product cards
- **Testing:** Vitest (unit), Playwright (e2e, demo mode)
- **Docs media:** Playwright screenshots + `gifenc`/`pngjs` GIF encoder (no ffmpeg needed)

## 🚀 Getting started

```bash
git clone https://github.com/BhargavKJani/virtual-tryon-studio.git
cd virtual-tryon-studio
npm install            # also copies the MediaPipe WASM into public/mediapipe
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY for the real AI stylist
npm run dev            # http://localhost:3000
```

Without `ANTHROPIC_API_KEY` the app runs fully in **demo mode**: the stylist answers from a built-in rules engine, and everything else works the same.

> The face model (`face_landmarker.task`, ~4 MB) is fetched from Google's MediaPipe model storage the first time the camera or upload is used. Sample models need no network.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (anchor math, cart, pricing, embed snippet, stylist, API route) |
| `npm run test:e2e` | Playwright e2e on a production build in demo mode (run `npm run build` first) |
| `npm run gen:art` | Regenerate the original SVG product art and sample models |
| `node scripts/capture-docs.mjs` | Re-capture README screenshots and `docs/demo.gif` (needs a server on :3210) |

### Embedding the widget

```html
<script async src="https://your-deployment.example/widget.js"
  data-shop="aurora-eyewear"
  data-categories="glasses,hats,earrings"
  data-accent="#22d3ee"
  data-position="bottom-right"></script>
```

A floating **Try it on** button opens `/embed` in an isolated iframe. Any element with `data-vto-product="<handle>"` opens the mirror pre-loaded with that product, and add-to-cart events are re-dispatched on the host page as `vto:add-to-cart` `CustomEvent`s.

## 💰 Business model

Virtual Try-On Studio is a **B2B SaaS**. The storefront is the live demo; the product sold is the mirror.

| Plan | Price | Includes |
|---|---|---|
| **Starter** | $49/mo | 5k try-ons/mo, widget + Shopify app, 50 SKUs |
| **Growth** | $199/mo | 50k try-ons/mo, unlimited SKUs, AI stylist on your catalogue, analytics, white-label |
| **Enterprise** | Custom | Unlimited try-ons, custom 3D/AR asset pipeline, SSO/SLA, headless SDK |

- **Annual billing**: 2 months free. 14-day free trial, no card.
- **Revenue levers**: usage overages per 1k try-ons, Shopify App Store distribution, paid asset-creation service (turning studio photos into try-on-ready PNG/SVG), affiliate/marketplace mode for multi-brand retailers.
- **Value prop**: AR try-on lifts conversion and cuts returns in eyewear and accessories, since buyers see fit and style before ordering. The ROI calculator on `/brands` frames the plan price against that uplift.
- **Moat**: privacy-first on-device inference (no video leaves the device, so there is no per-frame server cost), catalogue-aware AI stylist, and drop-in installs.

## 🗺️ Roadmap

- [ ] 3D glasses (glTF) with depth/occlusion behind ears, using the face transformation matrix
- [ ] Necklaces and hair accessories (pose + segmentation)
- [ ] Shopify app with product-handle sync, cart API bridge and theme app extension
- [ ] Merchant dashboard: try-on → add-to-cart funnel, top looks, A/B tests
- [ ] Automatic background removal for merchant product photos
- [ ] Shareable look links and social cards from snapshots
- [ ] Face-shape detection from landmarks to auto-seed the stylist
- [ ] i18n and multi-currency

## 📁 Project structure

```
src/
  app/
    (store)/           storefront: home, shop, try-on, brands, checkout
    embed/             chrome-less mirror loaded by widget.js
    api/chat/route.ts  Claude stylist + demo fallback
  components/          TryOnStudio, StylistChat, CartDrawer, brands tools…
  lib/                 tryon (anchor math), products, cart, stylist, brands, sample
public/
  products/*.svg       original product art (generated by scripts/gen-art.mjs)
  models/*.svg         illustrated sample models
  widget.js            embeddable widget loader
tests/unit, tests/e2e  Vitest + Playwright
docs/                  banner, screenshots, demo GIF
```

## ⚖️ License

[MIT](LICENSE) © 2026 Bhargav Jani. All products, brands ("Neon Atelier") and artwork in this demo are fictional and original.

## CI/CD

Every push and pull request runs **GitHub Actions** (`.github/workflows/ci.yml`): typecheck, lint, unit tests, production build and Playwright browser tests. Vercel deploys `main` automatically, and `.github/workflows/smoke.yml` checks each successful deployment (pages, `/api/status`, payments and AI switched on in production) with `scripts/smoke.sh`.

Working on this repo with Claude Code? The project skills in `.claude/skills/` explain the app (features → code, rules) and the **release** procedure.

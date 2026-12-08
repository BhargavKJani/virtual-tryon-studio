---
name: tryon-studio
description: Work on Try-On Studio (virtual try-on store): AR mirror, face-shape scan, AI stylist, AI look review, shop/cart/checkout, brand widget or its ₹ plans. Use for any feature, bug or copy change in this repo.
---

# Try-On Studio — AR accessories mirror

Try-On Studio is a demo accessories store (Neon Atelier) where shoppers try glasses, hats and earrings live on their face, plus a B2B embeddable widget for brands.

**Live:** https://virtual-tryon-studio-murex.vercel.app · **AI use name:** "AI styling session" (Free 3 · ₹9/day: 10 · ₹49/month: 60 · up to 8 Claude calls per session)

> **Demo-only mode (current default).** Payments and Claude are OFF unless the Vercel env var `APP_MODE=live` is set (`demoOnly()` in `src/lib/billing/config.ts`). In demo mode every feature uses its free demo engine, Pro features are unlocked, pricing shows the ₹ plans as "coming soon", and `/api/status` returns `demoOnly: true`. To start selling: set `APP_MODE=live` in Vercel → Redeploy → smoke test must show `billing:true, ai:true`.

## Features → code

| Feature | Code | AI? |
|---|---|---|
| AR mirror (MediaPipe Face Landmarker, 478 points), photo upload, sample models | `src/components/try-on-studio.tsx`, `src/lib/tryon.ts`, `src/lib/face-landmarker.ts` | no, on-device |
| **Face-shape scan** (round / oval / square / heart, averaged over 24 frames, user can override) | `src/lib/face-shape.ts`, face-shape bar in `try-on-experience.tsx` | no, on-device |
| AI stylist "Lumi" (knows the scanned face shape, ₹ budgets) | `src/lib/stylist.ts`, `/api/chat`, `stylist-chat.tsx` | session calls |
| **AI look review** (Claude vision on a ≤768px JPEG snapshot → score, works, tweaks, swaps) | `src/lib/review.ts`, `/api/review`, `look-review.tsx` | session call |
| Shared AI session for chat + review | `src/lib/ai-session.ts` (`postWithSession` retries once with a new use when `sessionOk:false`) | — |
| Shop, cart, checkout (₹, GST-inclusive, free shipping ≥ ₹999) | `src/lib/products.ts`, `src/lib/cart.ts` | no |
| Shopper plans `/pricing`; brand plans `/brands` (₹2,999 / ₹9,999 per month), embed widget `public/widget.js` | `src/lib/brands.ts`, `brands-tools.tsx` | no |

## Rules specific to Try-On Studio

- Camera frames never leave the device. Only a snapshot the shopper chooses to review is sent, and it isn't stored.
- Reviews must not comment on bodies, skin colour, weight or attractiveness (prompt says so; keep it).
- The `/embed` route must stay frameable (security headers exclude it); don't add X-Frame-Options there.
- Products are fictional; prices in `products.ts` are GST-inclusive ₹. Update the e2e cart total if prices change.

## Stack and conventions (all of Bhargav's apps)

- **Next.js 16 App Router** — this is NOT the Next.js in your training data. Read `AGENTS.md` and the guide in `node_modules/next/dist/docs/` before using a Next API. Route params are async (`RouteContext<"/api/x/[id]">`, `await ctx.params`); run `npx next typegen` before `tsc`.
- Fonts are self-hosted in `src/app/fonts/` via `next/font/local` (builds must not fetch Google Fonts).
- **Claude:** model `claude-haiku-5-5` (keeps each AI use under ₹1). Clients send `anthropic-workspace-id` when `ANTHROPIC_WORKSPACE_ID` is set. Every AI feature has a deterministic **demo engine** used without a key, without sign-in, when uses run out, or when Claude errors — the app must never break because AI is off.
- **Payments (shared billing kit, `src/lib/billing/*`):** Google sign-in via Supabase (PKCE) → `POST /api/billing/start` opens one *AI use* (a session with `MAX_CALLS_PER_USE` Claude calls) → AI routes call `aiGate(request, body)`, which is true only for a signed-in user whose session has calls left. Plans: Free (3 uses) / Day pass ₹9 / Monthly; Razorpay Orders + Checkout, signature-verified, webhook as backup; no auto-renew. Supabase tables `entitlements`, `payments`, `ai_sessions` with RPCs in `supabase/schema.sql` (RLS on, service-role only). Don't edit the kit in one app only — it is shared (`/home/claude/kit` or copy across all apps).
- **New AI feature checklist:** pure logic + demo engine in `src/lib/…` (unit-tested) → route in `src/app/api/…` that validates input, calls `aiGate`, falls back to the demo engine, and returns `mode` (and `sessionOk` for chat-style features) → UI uses `startAiUse`/`postAi` (or the app's session helper) and shows "Claude" vs "Quick/demo" → add a Playwright test in demo mode → update landing features, `PLAN_FEATURES` in `src/lib/billing/config.ts` and the FAQ.
- **India-first:** ₹ with `en-IN` grouping (₹1,25,000), UPI first, WhatsApp share links (`https://wa.me/?text=…`), Hindi where it helps.
- **Privacy:** send Claude aggregates or the minimum needed, never raw statements, camera video, IDs, UPI handles or account numbers. Say so in the UI.
- **Health/finance safety:** no medical, investment, tax or legal advice; gentle calorie deficits only; no comments on bodies or looks.

## Commands

```bash
npm run dev                 # local dev
npx next typegen && npx tsc --noEmit && npx eslint . --quiet && npx vitest run
npx next build && npx playwright test --reporter=line
```

Shipping, CI and rollback: use the **release** skill.

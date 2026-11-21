// Captures README screenshots and an animated demo GIF of the main flow.
// Usage: npm run build && npx next start -p 3210 & node scripts/capture-docs.mjs
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import gifenc from "gifenc";

const { GIFEncoder, quantize, applyPalette } = gifenc;
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const root = new URL("..", import.meta.url).pathname;
const docs = join(root, "docs");
mkdirSync(docs, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const shot = async (name, opts = {}) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(docs, `${name}.png`), ...opts });
  console.log("saved", name);
};

// Home
await page.goto(`${BASE}/`);
await page.waitForTimeout(1200);
await shot("home");

// Try-on with a full look
await page.goto(`${BASE}/try-on`);
await page.getByTestId("tryon-canvas").and(page.locator("[data-ready=true]")).waitFor();
await page.getByTestId("tryon-product-kitsune-cateye").click();
await page.getByTestId("tab-hats").click();
await page.getByTestId("tryon-product-drift-fedora").click();
await page.getByTestId("tab-earrings").click();
await page.getByTestId("tryon-product-comet-drops").click();
await page.getByTestId("snapshot").click();
await page.evaluate(() => window.scrollTo(0, 0));
await shot("try-on");

// Stylist chat
await page.getByTestId("chat-input").fill("I have a round face, bold party look under $100");
await page.getByTestId("chat-send").click();
await page.getByTestId("recommendation").first().waitFor();
await page.getByTestId("stylist-chat").scrollIntoViewIfNeeded();
await page.getByTestId("stylist-chat").screenshot({ path: join(docs, "stylist.png") });
console.log("saved stylist");

// Shop
await page.goto(`${BASE}/shop`);
await page.waitForTimeout(900);
await shot("shop");

// Brands
await page.goto(`${BASE}/brands`);
await page.waitForTimeout(900);
await shot("brands");
await page.locator("#embed").scrollIntoViewIfNeeded();
await page.frameLocator('[data-testid="embed-preview"]').getByTestId("tryon-canvas").and(page.frameLocator('[data-testid="embed-preview"]').locator("[data-ready=true]")).waitFor();
await page.waitForTimeout(800);
await page.locator("#embed").screenshot({ path: join(docs, "embed-builder.png") });
await page.locator("#pricing").scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.locator("#pricing").screenshot({ path: join(docs, "pricing.png") });
console.log("saved embed-builder, pricing");

// Mobile
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
const mp = await mobile.newPage();
await mp.goto(`${BASE}/try-on?product=synth-visor`);
await mp.getByTestId("tryon-canvas").and(mp.locator("[data-ready=true]")).waitFor();
await mp.waitForTimeout(600);
await mp.screenshot({ path: join(docs, "mobile.png") });
console.log("saved mobile");

// ---------- Demo GIF of the main flow ----------
const W = 960;
const H = 600;
const gifCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const gp = await gifCtx.newPage();
const frames = [];
const grab = async (hold = 1) => {
  const buf = await gp.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 800 } });
  frames.push({ buf, hold });
};
await gp.goto(`${BASE}/try-on`);
await gp.getByTestId("tryon-canvas").and(gp.locator("[data-ready=true]")).waitFor();
await gp.evaluate(() => window.scrollTo(0, 90));
await gp.waitForTimeout(300);
await grab(3);
for (const id of ["synth-visor", "kitsune-cateye", "halo-round"]) {
  await gp.getByTestId(`tryon-product-${id}`).click();
  await gp.waitForTimeout(250);
  await grab(2);
}
await gp.getByTestId("tab-hats").click();
for (const id of ["orbit-beanie", "drift-fedora"]) {
  await gp.getByTestId(`tryon-product-${id}`).click();
  await gp.waitForTimeout(250);
  await grab(2);
}
await gp.getByTestId("tab-earrings").click();
await gp.getByTestId("tryon-product-lumen-hoops").click();
await gp.waitForTimeout(250);
await grab(2);
await gp.getByTestId("sample-kai").click();
await gp.waitForTimeout(500);
await grab(3);
await gp.getByTestId("snapshot").click();
await gp.waitForTimeout(400);
await grab(3);
await gp.getByTestId("add-look").click();
await gp.waitForTimeout(300);
await grab(2);
await gp.getByTestId("cart-button").click();
await gp.waitForTimeout(500);
await grab(4);

const enc = GIFEncoder();
for (const { buf, hold } of frames) {
  const png = PNG.sync.read(buf);
  // Downscale 1280x800 → 960x600 (nearest-neighbour on a 4:3 grid).
  const data = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const sy = Math.floor((y * png.height) / H);
    for (let x = 0; x < W; x++) {
      const sx = Math.floor((x * png.width) / W);
      const si = (sy * png.width + sx) * 4;
      const di = (y * W + x) * 4;
      data[di] = png.data[si];
      data[di + 1] = png.data[si + 1];
      data[di + 2] = png.data[si + 2];
      data[di + 3] = 255;
    }
  }
  const palette = quantize(data, 256);
  const index = applyPalette(data, palette);
  enc.writeFrame(index, W, H, { palette, delay: 450 * hold });
}
enc.finish();
writeFileSync(join(docs, "demo.gif"), Buffer.from(enc.bytes()));
console.log("saved demo.gif", frames.length, "frames");

await browser.close();

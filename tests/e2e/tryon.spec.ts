import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const canvas = (page: Page) => page.getByTestId("tryon-canvas");

async function overlays(page: Page) {
  return Number(await canvas(page).getAttribute("data-overlays"));
}

test.describe("Virtual try-on (demo mode)", () => {
  test("home page hero leads to the mirror", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Try it on");
    await page.getByTestId("hero-cta").click();
    await expect(page).toHaveURL(/\/try-on/);
    await expect(canvas(page)).toHaveAttribute("data-ready", "true");
  });

  test("main flow: sample model → mix a look → snapshot → bag → checkout", async ({ page }) => {
    await page.goto("/try-on");
    await expect(canvas(page)).toHaveAttribute("data-ready", "true");
    await expect(canvas(page)).toHaveAttribute("data-source", "sample");
    await expect(page.getByTestId("tracking-status")).toHaveText(/pre-mapped/);
    // Default look has the Nova Aviator on.
    await expect.poll(() => overlays(page)).toBe(1);

    await page.getByTestId("tryon-product-synth-visor").click();
    await expect(page.getByTestId("tryon-product-synth-visor")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("tryon-product-nova-aviator")).toHaveAttribute("aria-pressed", "false");

    await page.getByTestId("tab-hats").click();
    await page.getByTestId("tryon-product-orbit-beanie").click();
    await page.getByTestId("tab-earrings").click();
    await page.getByTestId("tryon-product-lumen-hoops").click();
    // glasses + hat + two earrings
    await expect.poll(() => overlays(page)).toBe(4);

    // Switch to the second sample model; the look stays applied.
    await page.getByTestId("sample-kai").click();
    await expect.poll(() => overlays(page)).toBe(4);

    await page.getByTestId("snapshot").click();
    await expect(page.getByTestId("snapshots").getByRole("img")).toHaveCount(1);
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("download-snapshot").first().click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^neon-atelier-look-\d+\.png$/);

    await expect(page.getByTestId("current-look")).toContainText("Synth Visor");
    await page.getByTestId("add-look").click();
    await expect(page.getByTestId("cart-count")).toHaveText("3");

    await page.getByTestId("cart-button").click();
    await expect(page.getByTestId("cart-line")).toHaveCount(3);
    await expect(page.getByTestId("cart-total")).toHaveText("₹3,747"); // ₹2,199 + ₹699 + ₹849, GST included, free shipping
    await page.getByTestId("checkout-link").click();
    await page.getByTestId("place-order").click();
    await expect(page.getByTestId("order-confirmed")).toBeVisible();
    await expect(page.getByTestId("cart-count")).toHaveText("0");
  });

  test("deep link pre-selects a product", async ({ page }) => {
    await page.goto("/try-on?product=drift-fedora");
    await page.getByTestId("tab-hats").click();
    await expect(page.getByTestId("tryon-product-drift-fedora")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => overlays(page)).toBe(1);
  });

  test("camera unavailable falls back to the sample model", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.reject(new DOMException("denied", "NotAllowedError")) },
      });
    });
    await page.goto("/try-on");
    await page.getByTestId("start-camera").click();
    await expect(page.getByTestId("notice")).toContainText(/sample model/i);
    await expect(canvas(page)).toHaveAttribute("data-source", "sample");
  });

  test("photo upload fallback renders products on the uploaded image", async ({ page }) => {
    await page.goto("/try-on");
    await page.getByTestId("upload-input").setInputFiles(path.join(process.cwd(), "public/models/sample-model.svg"));
    await expect(canvas(page)).toHaveAttribute("data-source", "upload");
    await expect(page.getByTestId("tracking-status")).toHaveText(/Manual fit|Face detected/, { timeout: 30_000 });
    await expect.poll(() => overlays(page)).toBeGreaterThan(0);
  });

  test("AI stylist (demo mode) recommends products that can be tried on", async ({ page }) => {
    await page.goto("/try-on");
    await page.getByTestId("chat-input").fill("I have a round face, show me glasses under ₹2,000");
    await page.getByTestId("chat-send").click();
    await expect(page.getByTestId("stylist-mode")).toHaveText("Demo mode");
    await expect(page.getByTestId("assistant-message").last()).toContainText(/round face/i);
    const rec = page.getByTestId("recommendation").first();
    await expect(rec).toBeVisible();
    await page.getByTestId("try-kitsune-cateye").click();
    await expect(page.getByTestId("tryon-product-kitsune-cateye")).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("Store & brands", () => {
  test("catalogue filters and add to bag", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByTestId("product-card")).toHaveCount(13);
    await page.getByTestId("filter-hats").click();
    await expect(page.getByTestId("product-card")).toHaveCount(4);
    await page.getByRole("button", { name: "Add Vector Cap to bag" }).click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await page.reload();
    await expect(page.getByTestId("cart-count")).toHaveText("1"); // persisted
  });

  test("for-brands page: pricing toggle, embed builder and live widget preview", async ({ page }) => {
    await page.goto("/brands");
    await expect(page.getByTestId("price-growth")).toHaveText("₹9,999");
    await page.getByTestId("billing-annual").click();
    await expect(page.getByTestId("price-growth")).toHaveText("₹8,333");

    await page.getByTestId("embed-shop").fill("Lunar Optics");
    await expect(page.getByTestId("embed-snippet")).toContainText('data-shop="lunar-optics"');

    const frame = page.frameLocator('[data-testid="embed-preview"]');
    await expect(frame.getByTestId("tryon-canvas")).toHaveAttribute("data-ready", "true");
    await expect(frame.getByText("Powered by")).toBeVisible();
  });

  test("widget.js is served", async ({ request }) => {
    const res = await request.get("/widget.js");
    expect(res.ok()).toBe(true);
    expect(await res.text()).toContain("vto:add-to-cart");
  });
});

test("face-shape bar and AI look review (demo mode)", async ({ page }) => {
  await page.goto("/try-on");
  await expect(page.getByTestId("face-shape")).toContainText("Face shape");
  await page.getByLabel("Face shape").selectOption("round");
  await expect(page.getByTestId("face-shape")).toContainText("Angular frames");
  await page.getByTestId("snapshot").click();
  await page.getByTestId("review-snapshot").first().click();
  const review = page.getByTestId("look-review");
  await expect(review.getByTestId("review-score")).toBeVisible();
  await expect(review).toContainText("Quick review");
});

test("shopper plans page", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByTestId("demo-banner")).toContainText("Demo mode");
  await expect(page.getByTestId("plan-month")).toContainText("₹49");
  await page.getByTestId("demo-start").click();
  await expect(page).toHaveURL(/try-on/);
});

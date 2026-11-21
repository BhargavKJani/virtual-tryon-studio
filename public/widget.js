/*! Virtual Try-On Studio embeddable widget (demo) */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin = new URL(script.src).origin;
  var shop = script.dataset.shop || "your-store";
  var categories = script.dataset.categories || "glasses,hats,earrings";
  var accent = script.dataset.accent || "#22d3ee";
  var left = script.dataset.position === "bottom-left";

  var btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "✦ Try it on";
  btn.setAttribute("aria-label", "Open virtual try-on");
  btn.style.cssText =
    "position:fixed;bottom:24px;" + (left ? "left" : "right") + ":24px;z-index:2147483646;" +
    "padding:12px 20px;border:0;border-radius:999px;font:600 14px system-ui,sans-serif;cursor:pointer;" +
    "color:#05040d;background:" + accent + ";box-shadow:0 0 24px " + accent + "99";

  var overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;" +
    "background:rgba(5,4,13,.7);backdrop-filter:blur(6px)";
  var frame = document.createElement("iframe");
  frame.title = "Virtual try-on";
  frame.allow = "camera";
  frame.style.cssText = "width:min(960px,96vw);height:min(760px,92vh);border:0;border-radius:24px;background:#05040d";
  overlay.appendChild(frame);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) overlay.style.display = "none";
  });

  function open(product) {
    var q = "?shop=" + encodeURIComponent(shop) + "&categories=" + encodeURIComponent(categories) +
      "&accent=" + encodeURIComponent(accent) + (product ? "&product=" + encodeURIComponent(product) : "");
    frame.src = origin + "/embed" + q;
    overlay.style.display = "flex";
  }

  btn.addEventListener("click", function () { open(); });
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-vto-product]");
    if (t) open(t.getAttribute("data-vto-product"));
  });
  window.addEventListener("message", function (e) {
    if (e.origin !== origin || !e.data || e.data.type !== "vto:add-to-cart") return;
    document.dispatchEvent(new CustomEvent("vto:add-to-cart", { detail: e.data }));
  });

  document.body.appendChild(btn);
  document.body.appendChild(overlay);
})();

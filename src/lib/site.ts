/** Public site details used for SEO, social previews, robots and the sitemap. */
export const SITE = {
  name: "Try-On Studio",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://virtual-tryon-studio-murex.vercel.app").replace(/\/$/, ""),
  tagline: "Let shoppers try it on before they buy",
  description: "Live webcam try-on for glasses, hats and earrings, with an AI stylist and an embeddable widget for online stores.",
  accent: "#ff8a5c",
  accent2: "#c084fc",
  background: "#05040d",
  routes: ["/", "/shop", "/try-on", "/pricing", "/brands"],
};

/** Legal and contact pages, hosted on Bhargav's site and shared by all his apps. */
export const LEGAL_LINKS = [
  { label: "Privacy", href: "https://bhargavkjani.github.io/BhargavKJani/privacy.html" },
  { label: "Terms", href: "https://bhargavkjani.github.io/BhargavKJani/terms.html" },
  { label: "Refunds", href: "https://bhargavkjani.github.io/BhargavKJani/refund.html" },
  { label: "Contact", href: "https://bhargavkjani.github.io/BhargavKJani/contact.html" },
];

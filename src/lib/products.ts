export type Category = "glasses" | "hats" | "earrings";
export type FaceShape = "round" | "oval" | "square" | "heart";
export type Style = "futuristic" | "classic" | "minimal" | "bold" | "retro" | "playful";

export interface Fit {
  /** Which face anchor the product is attached to. */
  anchor: "eyes" | "forehead" | "ears";
  /** Rendered width relative to the reference distance (eye distance for glasses, face width otherwise). */
  widthRatio: number;
  /** Width / height of the art. */
  aspect: number;
  /** Fraction (0..1) of the art height that sits on the anchor point. */
  pivotY: number;
  /** Extra vertical offset in face-height units (positive = down). */
  offsetY: number;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  description: string;
  colorway: string;
  styles: Style[];
  faceShapes: FaceShape[];
  badge?: string;
  fit: Fit;
}

const glassesFit = (widthRatio = 2.25): Fit => ({
  anchor: "eyes",
  widthRatio,
  aspect: 400 / 140,
  pivotY: 0.5,
  offsetY: 0,
});
const hatFit = (widthRatio = 1.4, offsetY = 0.06): Fit => ({
  anchor: "forehead",
  widthRatio,
  aspect: 400 / 300,
  pivotY: 0.86,
  offsetY,
});
const earringFit = (widthRatio = 0.12): Fit => ({
  anchor: "ears",
  widthRatio,
  aspect: 60 / 160,
  pivotY: 0.03,
  offsetY: 0,
});

export const PRODUCTS: Product[] = [
  {
    id: "nova-aviator",
    name: "Nova Aviator",
    category: "glasses",
    price: 1499,
    image: "/products/nova-aviator.svg",
    description: "Teardrop lenses with a gold bridge and a sunset gradient tint.",
    colorway: "Gold / Sunset",
    styles: ["classic", "retro", "bold"],
    faceShapes: ["heart", "square", "oval"],
    badge: "Bestseller",
    fit: glassesFit(2.3),
  },
  {
    id: "halo-round",
    name: "Halo Round",
    category: "glasses",
    price: 1199,
    image: "/products/halo-round.svg",
    description: "Thin round wire frames that soften strong, angular jawlines.",
    colorway: "Silver / Clear",
    styles: ["minimal", "retro", "classic"],
    faceShapes: ["square", "oval", "heart"],
    fit: glassesFit(2.15),
  },
  {
    id: "kitsune-cateye",
    name: "Kitsune Cat-Eye",
    category: "glasses",
    price: 1599,
    image: "/products/kitsune-cateye.svg",
    description: "Upswept magenta cat-eye frames that lift and sharpen round faces.",
    colorway: "Magenta / Smoke",
    styles: ["bold", "retro", "playful"],
    faceShapes: ["round", "oval", "heart"],
    badge: "New",
    fit: glassesFit(2.3),
  },
  {
    id: "synth-visor",
    name: "Synth Visor",
    category: "glasses",
    price: 2199,
    image: "/products/synth-visor.svg",
    description: "One-piece shield visor with a cyan-to-violet holographic lens.",
    colorway: "Holo Cyan",
    styles: ["futuristic", "bold"],
    faceShapes: ["oval", "square", "round"],
    badge: "Limited",
    fit: glassesFit(2.45),
  },
  {
    id: "pixel-square",
    name: "Pixel Square",
    category: "glasses",
    price: 1299,
    image: "/products/pixel-square.svg",
    description: "Chunky matte-black rectangles that add structure to round faces.",
    colorway: "Matte Black",
    styles: ["classic", "minimal"],
    faceShapes: ["round", "oval"],
    fit: glassesFit(2.25),
  },
  {
    id: "orbit-beanie",
    name: "Orbit Beanie",
    category: "hats",
    price: 699,
    image: "/products/orbit-beanie.svg",
    description: "Ribbed knit beanie with a reflective neon band.",
    colorway: "Ultraviolet",
    styles: ["playful", "minimal", "futuristic"],
    faceShapes: ["oval", "heart", "square"],
    fit: hatFit(1.32, 0.1),
  },
  {
    id: "drift-fedora",
    name: "Drift Fedora",
    category: "hats",
    price: 1249,
    image: "/products/drift-fedora.svg",
    description: "Wide-brim felt fedora that balances long and heart-shaped faces.",
    colorway: "Charcoal / Teal",
    styles: ["classic", "retro"],
    faceShapes: ["heart", "oval", "round"],
    badge: "Bestseller",
    fit: hatFit(1.75, 0.05),
  },
  {
    id: "vector-cap",
    name: "Vector Cap",
    category: "hats",
    price: 599,
    image: "/products/vector-cap.svg",
    description: "Structured six-panel cap with a curved holo brim.",
    colorway: "Midnight / Holo",
    styles: ["futuristic", "playful"],
    faceShapes: ["oval", "square", "round"],
    fit: hatFit(1.45, 0.08),
  },
  {
    id: "muse-beret",
    name: "Muse Beret",
    category: "hats",
    price: 799,
    image: "/products/muse-beret.svg",
    description: "Soft wool beret, worn tilted, in a deep berry tone.",
    colorway: "Berry",
    styles: ["classic", "playful", "retro"],
    faceShapes: ["square", "oval", "heart"],
    fit: hatFit(1.4, 0.1),
  },
  {
    id: "lumen-hoops",
    name: "Lumen Hoops",
    category: "earrings",
    price: 849,
    image: "/products/lumen-hoops.svg",
    description: "Gold-tone hoops with a soft glow finish.",
    colorway: "Gold",
    styles: ["classic", "bold"],
    faceShapes: ["square", "oval", "heart", "round"],
    badge: "Bestseller",
    fit: earringFit(0.16),
  },
  {
    id: "quasar-studs",
    name: "Quasar Studs",
    category: "earrings",
    price: 499,
    image: "/products/quasar-studs.svg",
    description: "Tiny star-cut studs in cyan crystal.",
    colorway: "Cyan Crystal",
    styles: ["minimal", "futuristic"],
    faceShapes: ["round", "oval", "heart", "square"],
    fit: earringFit(0.1),
  },
  {
    id: "comet-drops",
    name: "Comet Drops",
    category: "earrings",
    price: 999,
    image: "/products/comet-drops.svg",
    description: "Long drop earrings that elongate round faces.",
    colorway: "Rose / Violet",
    styles: ["bold", "playful", "futuristic"],
    faceShapes: ["round", "square", "oval"],
    badge: "New",
    fit: earringFit(0.13),
  },
  {
    id: "prism-cuffs",
    name: "Prism Drops",
    category: "earrings",
    price: 749,
    image: "/products/prism-cuffs.svg",
    description: "Geometric prism pendants that catch the light.",
    colorway: "Iridescent",
    styles: ["futuristic", "minimal"],
    faceShapes: ["heart", "oval", "round"],
    fit: earringFit(0.12),
  },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "glasses", label: "Glasses" },
  { id: "hats", label: "Hats" },
  { id: "earrings", label: "Earrings" },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function productsByCategory(category: Category | "all"): Product[] {
  return category === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
}

export function formatPrice(value: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
}

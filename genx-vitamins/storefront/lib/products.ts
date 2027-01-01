export type Category = "Supplements" | "Apparel" | "Bottles & Gear";
export type ArtKind = "bottle" | "tub" | "tee" | "hoodie" | "joggers" | "flask" | "shaker";

export type Product = {
  handle: string;
  title: string;
  tagline: string;
  category: Category;
  /** US dollars, one-time purchase */
  price: number;
  art: ArtKind;
  /** Bottle picture in public/, used instead of the drawing */
  photo?: string;
  /** Women's line, shown with pink accents */
  womens?: boolean;
  /** Short name printed on the drawn label */
  label: string;
  highlights: string[];
  sizes?: string[];
  supplier: "supliful" | "printful";
  goals: Goal[];
  /** The rest comes from the owner area. Live checkout refuses anything that isn't live. */
  live?: boolean;
  facts?: string;
  otherIngredients?: string;
  warnings?: string;
  madeIn?: string;
};

export type Goal = "Daily health" | "Strength" | "Recovery" | "Women's" | "Workout gear";
export const GOALS: Goal[] = ["Daily health", "Strength", "Recovery", "Women's", "Workout gear"];

export const CATEGORIES: Category[] = ["Supplements", "Apparel", "Bottles & Gear"];
export const FREE_SHIPPING_AT = 60;
/** US dollars, charged on orders under FREE_SHIPPING_AT. PLACEHOLDER: set from the suppliers' real shipping prices. */
export const SHIPPING_FLAT = 6.95;
export const SUBSCRIBE_DISCOUNT = 0.2;

const SIZES = ["S", "M", "L", "XL", "2XL"];

export const PRODUCTS: Product[] = [
  {
    handle: "daily-core-multi",
    supplier: "supliful",
    goals: ["Daily health"],
    title: "Daily Core Multi",
    tagline: "Essential vitamins and minerals to help fill everyday nutrition gaps.*",
    category: "Supplements",
    price: 29,
    art: "bottle",
    label: "DAILY CORE MULTI",
    photo: "/products/daily.webp",
    highlights: ["Vitamins", "Minerals"],
  },
  {
    handle: "womens-daily-multi",
    supplier: "supliful",
    goals: ["Daily health", "Women's"],
    title: "Women's Daily Multi",
    tagline: "Essential vitamins and minerals in a daily formula for women.*",
    category: "Supplements",
    price: 29,
    art: "bottle",
    label: "WOMEN'S DAILY",
    photo: "/products/women.webp",
    womens: true,
    highlights: ["Vitamins", "Minerals"],
  },
  {
    handle: "recovery-stack",
    supplier: "supliful",
    goals: ["Recovery"],
    title: "Recovery Stack",
    tagline: "Magnesium, omega-3 and electrolytes to support muscle recovery after training.*",
    category: "Supplements",
    price: 39,
    art: "bottle",
    label: "RECOVERY STACK",
    photo: "/products/recovery.webp",
    highlights: ["Magnesium", "Omega-3", "Electrolytes"],
  },
  {
    handle: "joint-support",
    supplier: "supliful",
    goals: ["Recovery"],
    title: "Joint Support",
    tagline: "Collagen, glucosamine and vitamin D3 to support healthy joints.*",
    category: "Supplements",
    price: 34,
    art: "bottle",
    label: "JOINT SUPPORT",
    photo: "/products/joint.webp",
    highlights: ["Collagen", "Glucosamine", "Vitamin D3"],
  },
  {
    handle: "gen-x-whey-protein",
    supplier: "supliful",
    goals: ["Strength", "Recovery"],
    title: "Gen X Whey Protein",
    tagline: "20g+ protein per scoop to support lean muscle as part of a balanced diet.*",
    category: "Supplements",
    price: 49,
    art: "tub",
    label: "WHEY PROTEIN",
    highlights: ["Whey protein", "20g+ per scoop"],
  },
  {
    handle: "gen-x-performance-tee",
    supplier: "printful",
    goals: ["Workout gear"],
    title: "Gen X Performance Tee",
    tagline: "Moisture-wicking, relaxed fit, metallic Gen X logo.",
    category: "Apparel",
    price: 28,
    art: "tee",
    label: "",
    highlights: ["Moisture-wicking", "Relaxed fit"],
    sizes: SIZES,
  },
  {
    handle: "gen-x-hoodie",
    supplier: "printful",
    goals: ["Workout gear"],
    title: "Gen X Hoodie",
    tagline: "Heavyweight fleece for warm-ups and cool-downs.",
    category: "Apparel",
    price: 54,
    art: "hoodie",
    label: "",
    highlights: ["Heavyweight fleece"],
    sizes: SIZES,
  },
  {
    handle: "gen-x-joggers",
    supplier: "printful",
    goals: ["Workout gear"],
    title: "Gen X Joggers",
    tagline: "Tapered fit with room to move.",
    category: "Apparel",
    price: 46,
    art: "joggers",
    label: "",
    highlights: ["Tapered fit"],
    sizes: SIZES,
  },
  {
    handle: "insulated-water-bottle",
    supplier: "printful",
    goals: ["Workout gear"],
    title: "Insulated Water Bottle",
    tagline: "32 oz stainless steel, keeps water cold all day.",
    category: "Bottles & Gear",
    price: 32,
    art: "flask",
    label: "",
    highlights: ["32 oz", "Stainless steel"],
  },
  {
    handle: "gen-x-shaker",
    supplier: "printful",
    goals: ["Workout gear"],
    title: "Gen X Shaker",
    tagline: "Leak-proof shaker with mixing ball.",
    category: "Bottles & Gear",
    price: 16,
    art: "shaker",
    label: "",
    highlights: ["Leak-proof", "Mixing ball"],
  },
];

export const getProduct = (handle: string, list = PRODUCTS) => list.find((p) => p.handle === handle);
export const canSubscribe = (p: Product) => p.category === "Supplements";
export const subscriptionPrice = (p: Product) =>
  Math.round(p.price * (1 - SUBSCRIBE_DISCOUNT) * 100) / 100;
/** Why a cart line can't be bought for real yet, or null when it can. Test mode ignores this. */
export function notOnSale(p: Product, subscription: boolean): string | null {
  if (!p.live) return p.category === "Supplements" && !p.facts ? "Not on sale until its Supplement Facts are posted." : "Not on sale yet.";
  if (subscription) return "Monthly delivery isn't open yet. Choose one time instead.";
  return null;
}
export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

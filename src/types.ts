export type ProductType = "tshirt" | "mug" | "totebag" | "hoodie" | "phonecase";

export interface MockupProduct {
  id: ProductType;
  name: string;
  category: string;
  description: string;
  defaultColor: string;
  colors: { name: string; hex: string }[];
  // Safe zone for logo placement in percentages relative to the product container
  safeZone: {
    top: number;    // % from top
    left: number;   // % from left
    width: number;  // % width
    height: number; // % height
  };
}

export interface LogoSettings {
  x: number;          // relative % offset from center of safe zone (-50 to 50)
  y: number;          // relative % offset from center of safe zone (-50 to 50)
  scale: number;      // 0.1 to 3
  rotation: number;   // 0 to 360 degrees
  opacity: number;    // 0 to 1
  blendMode: "normal" | "multiply" | "screen" | "overlay";
  flipH: boolean;
  flipV: boolean;
}

export const PRODUCTS: MockupProduct[] = [
  {
    id: "tshirt",
    name: "Premium Cotton Tee",
    category: "Apparel",
    description: "A modern crew-neck retail-fit premium cotton t-shirt with realistic curves.",
    defaultColor: "#ffffff",
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Slate Blue", hex: "#1e293b" },
      { name: "Crimson", hex: "#991b1b" },
      { name: "Forest Green", hex: "#166534" },
      { name: "Heather Grey", hex: "#94a3b8" },
      { name: "Obsidian Black", hex: "#111827" },
    ],
    safeZone: {
      top: 26,
      left: 32,
      width: 36,
      height: 44,
    }
  },
  {
    id: "hoodie",
    name: "Cozy Fleece Hoodie",
    category: "Apparel",
    description: "Relaxed fit fleece hoodie featuring comfortable cuffs, pockets, and hood.",
    defaultColor: "#ffffff",
    colors: [
      { name: "Off-White", hex: "#fafafa" },
      { name: "Navy Blue", hex: "#1e1b4b" },
      { name: "Burgundy", hex: "#7f1d1d" },
      { name: "Sage Green", hex: "#2f4f4f" },
      { name: "Carbon Black", hex: "#1a1a1a" },
    ],
    safeZone: {
      top: 30,
      left: 33,
      width: 34,
      height: 35,
    }
  },
  {
    id: "mug",
    name: "Classic Ceramic Mug",
    category: "Drinkware",
    description: "A durable 11oz high-gloss ceramic coffee mug with a comfortable C-handle.",
    defaultColor: "#ffffff",
    colors: [
      { name: "Glossy White", hex: "#ffffff" },
      { name: "Teal Green", hex: "#0f766e" },
      { name: "Royal Purple", hex: "#581c87" },
      { name: "Mustard Gold", hex: "#b45309" },
      { name: "Midnight Black", hex: "#090d16" },
    ],
    safeZone: {
      top: 22,
      left: 20,
      width: 48,
      height: 56,
    }
  },
  {
    id: "totebag",
    name: "Canvas Shopping Bag",
    category: "Accessories",
    description: "Eco-friendly heavy-weight organic canvas tote bags with reinforced stitching.",
    defaultColor: "#e5e7eb",
    colors: [
      { name: "Natural Canvas", hex: "#e5e7eb" },
      { name: "Mustard Yellow", hex: "#ca8a04" },
      { name: "Olive", hex: "#3f6212" },
      { name: "Espresso", hex: "#451a03" },
      { name: "Midnight Navy", hex: "#0c4a6e" },
    ],
    safeZone: {
      top: 35,
      left: 26,
      width: 48,
      height: 48,
    }
  },
  {
    id: "phonecase",
    name: "Slim Fit Phone Case",
    category: "Tech Accessories",
    description: "Sleek, shock-absorbent poly-carbonate custom defensive protective shell case.",
    defaultColor: "#ffffff",
    colors: [
      { name: "Clear/White", hex: "#ffffff" },
      { name: "Blush Pink", hex: "#fbcfe8" },
      { name: "Lavender", hex: "#ddd6fe" },
      { name: "Pacific Blue", hex: "#bae6fd" },
      { name: "Tactical Matte Black", hex: "#1f2937" },
    ],
    safeZone: {
      top: 15,
      left: 15,
      width: 70,
      height: 70,
    }
  }
];

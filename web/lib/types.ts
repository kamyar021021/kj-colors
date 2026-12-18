export type ColorItem = {
  id: number;
  name: string;
  hex: string;
  category: string;
  description: string;
  emotion: string;
  personality: string;
  mood: string;
  symbolism: string;
  use_case: string;
  keywords: string;
  r: number;
  g: number;
  b: number;
  hue: number;
  saturation: number;
  lightness: number;
  contrast_level: string;
};

export type Palette = {
  slug: string;
  title: string;
  description: string;
  colors: string[];
  tags: string[];
  curated?: boolean;
  likes?: number;
};

export type HarmonyScheme =
  | "analogous"
  | "complementary"
  | "triadic"
  | "split"
  | "monochrome";

export type AiMood = {
  id: string;
  label: string;
  description: string;
  hueRange: [number, number];
  satRange: [number, number];
  lightRange: [number, number];
  schemes: HarmonyScheme[];
  steps: number[];
  explanation: string;
};
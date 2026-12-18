// تبدیل‌های LAB مطابق نسخه‌ی پایتون (باید دقیقاً یکی باشند)

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

const M = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.0721750],
  [0.0193339, 0.1191920, 0.9503041],
];
const M_INV = [
  [3.2404542, -1.5371385, -0.4985314],
  [-0.9692660, 1.8760108, 0.0415560],
  [0.0556434, -0.2040259, 1.0572252],
];
const WHITE = [0.95047, 1.0, 1.08883];

export function hexToRgb01(hex: string): [number, number, number] | null {
  const h = hex.trim().replace(/^#/, "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16) / 255,
    parseInt(full.slice(2, 4), 16) / 255,
    parseInt(full.slice(4, 6), 16) / 255,
  ];
}

export function rgb01ToHex(r: number, g: number, b: number): string {
  const to = (v: number) =>
    Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0").toUpperCase();
  return "#" + to(r) + to(g) + to(b);
}

export function rgb01ToLab(rgb: [number, number, number]): [number, number, number] {
  const lr = srgbToLinear(rgb[0]);
  const lg = srgbToLinear(rgb[1]);
  const lb = srgbToLinear(rgb[2]);
  const x = (M[0][0] * lr + M[0][1] * lg + M[0][2] * lb) / WHITE[0];
  const y = (M[1][0] * lr + M[1][1] * lg + M[1][2] * lb) / WHITE[1];
  const z = (M[2][0] * lr + M[2][1] * lg + M[2][2] * lb) / WHITE[2];
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labToRgb01(lab: [number, number, number]): [number, number, number] {
  const [L, a, b] = lab;
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inv = (t: number) =>
    t > 6 / 29 ? t * t * t : 3 * (6 / 29) * (6 / 29) * (t - 4 / 29);
  const xr = inv(fx), yr = inv(fy), zr = inv(fz);
  const x = xr * WHITE[0], y = yr * WHITE[1], z = zr * WHITE[2];
  const lr = M_INV[0][0] * x + M_INV[0][1] * y + M_INV[0][2] * z;
  const lg = M_INV[1][0] * x + M_INV[1][1] * y + M_INV[1][2] * z;
  const lb = M_INV[2][0] * x + M_INV[2][1] * y + M_INV[2][2] * z;
  return [
    Math.max(0, Math.min(1, linearToSrgb(lr))),
    Math.max(0, Math.min(1, linearToSrgb(lg))),
    Math.max(0, Math.min(1, linearToSrgb(lb))),
  ];
}

export function hexToLab(hex: string): [number, number, number] | null {
  const rgb = hexToRgb01(hex);
  return rgb ? rgb01ToLab(rgb) : null;
}

export function labToHex(lab: [number, number, number]): string {
  const rgb = labToRgb01(lab);
  return rgb01ToHex(rgb[0], rgb[1], rgb[2]);
}

export function hexToLabNorm(hex: string): [number, number, number] | null {
  const lab = hexToLab(hex);
  if (!lab) return null;
  return [lab[0] / 50 - 1, lab[1] / 128, lab[2] / 128];
}

export function denormLabToHex(n: [number, number, number]): string {
  return labToHex([(n[0] + 1) * 50, n[1] * 128, n[2] * 128]);
}
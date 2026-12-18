export function copyText(text: string): void {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text: string): void {
  if (typeof document === "undefined") return;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } catch {}
  document.body.removeChild(ta);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function cleanLabel(v?: string, max = 24): string {
  if (!v) return "";
  return String(v)
    .replace(/\(.*?\)/g, "")
    .replace(/[.,;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function hexToPath(hex: string): string {
  return hex.replace("#", "").toUpperCase();
}

const CONTRAST_MAP: Record<string, string> = {
  Dark: "تیره",
  Light: "روشن",
  Medium: "متوسط",
};

export function translateContrast(v?: string): string {
  if (!v) return "";
  const key = v.trim();
  return CONTRAST_MAP[key] || cleanLabel(key, 14);
}
import fs from "fs";
import path from "path";
import * as ort from "onnxruntime-node";
import { getSession } from "./onnx";
import { denormLabToHex, hexToLab, labToHex } from "./lab";
import { normalizeHex } from "@/lib/color";

function sampleNormal(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function labDistance(a: [number, number, number], b: [number, number, number]): number {
  const dL = a[0] - b[0];
  const da = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dL * dL + da * da + db * db);
}

let latentsCache: number[][] | null = null;

function loadLatents(): number[][] | null {
  if (latentsCache) return latentsCache;
  try {
    const p = path.join(process.cwd(), "models", "color_latents.json");
    if (!fs.existsSync(p)) return null;
    const parsed = JSON.parse(fs.readFileSync(p, "utf-8"));
    if (Array.isArray(parsed) && parsed.length > 0) {
      latentsCache = parsed as number[][];
      return latentsCache;
    }
  } catch (e) {
    console.warn("[ai] failed to load color_latents.json:", e);
  }
  return null;
}

function generateNearColors(hex: string, count: number): string[] {
  const lab = hexToLab(hex);
  if (!lab) return [];
  const [L, a, b] = lab;
  const C = Math.hypot(a, b);
  const hDeg = (Math.atan2(b, a) * 180) / Math.PI;

  const hueOffsets = [-28, 14, -12, 26, 40, -40, 6, -6, 20, -20, 33, -33];
  const lightOffsets = [-10, 7, -5, 11, 4, -13, 0, 8, -8, 12, -2, 2];
  const chromaScales = [1.18, 0.88, 1.05, 0.82, 1.28, 0.78, 1.0, 1.1, 0.92, 1.22, 0.85, 1.15];

  const colors: string[] = [];
  const seen = new Set<string>([hex.toUpperCase()]);
  const labs: [number, number, number][] = [];

  for (let i = 0; i < count * 6 && colors.length < count; i++) {
    const idx = i % hueOffsets.length;
    const jitter = () => (Math.random() - 0.5) * 4;
    const h = hDeg + hueOffsets[idx] + jitter();
    const L2 = Math.max(8, Math.min(94, L + lightOffsets[idx] + jitter()));
    const baseC = C < 6 ? 32 + Math.random() * 16 : C;
    const C2 = Math.max(6, Math.min(120, baseC * chromaScales[idx] + jitter() * 2));
    const rad = (h * Math.PI) / 180;
    const newLab: [number, number, number] = [L2, C2 * Math.cos(rad), C2 * Math.sin(rad)];
    const newHex = labToHex(newLab);
    if (!newHex || seen.has(newHex)) continue;
    if (labs.some((prev) => labDistance(prev, newLab) < 10)) continue;

    seen.add(newHex);
    labs.push(newLab);
    colors.push(newHex);
  }
  return colors;
}

function pickDiverseColors(candidates: string[], count: number): string[] {
  const unique = Array.from(new Set(candidates));
  if (unique.length <= count) return unique;

  const labs = unique.map((h) => hexToLab(h) || ([50, 0, 0] as [number, number, number]));
  const selected = [0];
  const minDists = labs.map((l) => labDistance(l, labs[0]));

  while (selected.length < count) {
    let bestIdx = -1;
    let bestDist = -1;
    for (let i = 0; i < labs.length; i++) {
      if (selected.includes(i)) continue;
      if (minDists[i] > bestDist) {
        bestDist = minDists[i];
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    selected.push(bestIdx);
    for (let i = 0; i < labs.length; i++) {
      const d = labDistance(labs[i], labs[bestIdx]);
      if (d < minDists[i]) minDists[i] = d;
    }
  }
  return selected.map((i) => unique[i]);
}

export async function aiGenerateNovelColors(count: number): Promise<string[] | null> {
  const session = await getSession("cvae_color_decoder.onnx");
  const latents = loadLatents();

  if (!session || !latents || latents.length === 0) return null;

  const candidateCount = Math.max(count * 8, 48);
  const z = new Float32Array(16 * candidateCount);

  for (let i = 0; i < candidateCount; i++) {
    let i1 = Math.floor(Math.random() * latents.length);
    let i2 = Math.floor(Math.random() * latents.length);
    if (i1 === i2) i2 = (i2 + 1) % latents.length;
    const alpha = Math.random() * 1.5 - 0.25; // -0.25 .. 1.25 برای رنگ‌های کاملاً تازه
    for (let d = 0; d < 16; d++) {
      const base = alpha * latents[i1][d] + (1 - alpha) * latents[i2][d];
      z[i * 16 + d] = base + sampleNormal() * 0.35;
    }
  }

  const out = await session.run({
    z: new ort.Tensor("float32", z, [candidateCount, 16]),
  });

  const data = out.color.data as Float32Array;
  const candidates: string[] = [];
  for (let i = 0; i < candidateCount; i++) {
    const off = i * 3;
    candidates.push(denormLabToHex([data[off], data[off + 1], data[off + 2]]));
  }

  return pickDiverseColors(candidates, count);
}
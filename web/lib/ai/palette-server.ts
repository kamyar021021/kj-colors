import * as ort from "onnxruntime-node";
import { AI_MOODS } from "@/lib/constants";
import { getSession } from "./onnx";
import { hexToLabNorm, denormLabToHex, hexToLab } from "./lab";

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

function paletteLabs(colors: string[]): [number, number, number][] {
  const labs: [number, number, number][] = [];
  for (const hex of colors) {
    const lab = hexToLab(hex);
    if (lab) labs.push(lab);
  }
  return labs;
}

function meanChroma(colors: string[]): number {
  const labs = paletteLabs(colors);
  if (!labs.length) return 0;
  const sum = labs.reduce((acc, l) => acc + Math.sqrt(l[1] * l[1] + l[2] * l[2]), 0);
  return sum / labs.length;
}

function lightnessSpread(colors: string[]): number {
  const labs = paletteLabs(colors);
  if (labs.length < 2) return 0;
  const Ls = labs.map((l) => l[0]);
  return Math.max(...Ls) - Math.min(...Ls);
}

// برای مقایسه‌ی پالت‌ها (مرتب‌شده بر اساس روشنایی)
function paletteVector(colors: string[]): number[] {
  const labs = paletteLabs(colors).sort((a, b) => a[0] - b[0]);
  const vec: number[] = [];
  for (const l of labs) vec.push(l[0], l[1], l[2]);
  return vec;
}

function vectorDistance(a: number[], b: number[]): number {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function pickDiverse(candidates: string[][], count: number): string[][] {
  if (candidates.length <= count) return candidates;
  const vectors = candidates.map(paletteVector);

  // نقطه‌ی شروع: پالت با بیشترین تنوع روشنایی
  let firstIdx = 0;
  let bestSpread = -1;
  candidates.forEach((p, i) => {
    const s = lightnessSpread(p);
    if (s > bestSpread) {
      bestSpread = s;
      firstIdx = i;
    }
  });

  const selected = [firstIdx];
  const minDists = vectors.map((v) => vectorDistance(v, vectors[firstIdx]));

  while (selected.length < count) {
    let nextIdx = -1;
    let maxDist = -1;
    for (let i = 0; i < vectors.length; i++) {
      if (selected.includes(i)) continue;
      if (minDists[i] > maxDist) {
        maxDist = minDists[i];
        nextIdx = i;
      }
    }
    if (nextIdx < 0) break;
    selected.push(nextIdx);
    for (let i = 0; i < vectors.length; i++) {
      const d = vectorDistance(vectors[i], vectors[nextIdx]);
      if (d < minDists[i]) minDists[i] = d;
    }
  }

  return selected.map((i) => candidates[i]);
}

export async function aiGeneratePalettes(
  moodId: string,
  seedHexes: string[],
  count: number
): Promise<string[][] | null> {
  const session = await getSession("cvae_palette_decoder.onnx");
  if (!session) return null;

  const seeds = seedHexes.slice(0, 3);
  const candidateCount = Math.max(count * 6, 24);

  const cond = new Float32Array(20 * candidateCount);
  const moodIdx = AI_MOODS.findIndex((m) => m.id === moodId);

  for (let b = 0; b < candidateCount; b++) {
    const base = b * 20;
    seeds.forEach((hex, i) => {
      const lab = hexToLabNorm(hex);
      if (lab) {
        cond[base + i * 3] = lab[0];
        cond[base + i * 3 + 1] = lab[1];
        cond[base + i * 3 + 2] = lab[2];
        cond[base + 9 + i] = 1.0;
      }
    });
    if (moodIdx >= 0) cond[base + 12 + moodIdx] = 1.0;
  }

  const z = new Float32Array(16 * candidateCount);
  for (let i = 0; i < z.length; i++) z[i] = sampleNormal() * 1.15;

  const out = await session.run({
    z: new ort.Tensor("float32", z, [candidateCount, 16]),
    condition: new ort.Tensor("float32", cond, [candidateCount, 20]),
  });

  const data = out.palette.data as Float32Array;
  const candidates: string[][] = [];

  for (let b = 0; b < candidateCount; b++) {
    const colors: string[] = [];
    for (let i = 0; i < 5; i++) {
      const off = b * 15 + i * 3;
      colors.push(denormLabToHex([data[off], data[off + 1], data[off + 2]]));
    }
    // seedها دقیقاً در جایگاه‌های اول
    for (let j = 0; j < seeds.length; j++) {
      colors[j] = seeds[j].toUpperCase();
    }
    candidates.push(colors);
  }

  // فیلتر پالت‌های بی‌رنگ برای moodهای رنگی
  const chromaThreshold: Record<string, number> = {
    happy: 12,
    modern: 12,
    iranian: 12,
    night: 10,
    luxury: 8,
    nature: 8,
    pastel: 8,
    calm: 3,
  };
  const minChroma = chromaThreshold[moodId] ?? 5;
  const colorful = candidates.filter((p) => meanChroma(p) >= minChroma);
  const pool = colorful.length >= count ? colorful : candidates;

  return pickDiverse(pool, count);
}
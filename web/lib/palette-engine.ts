import { AI_MOODS, HARMONY_LABELS } from "./constants";
import { hexToHsl, hslToHex, normalizeHex } from "./color";
import type { HarmonyScheme } from "./types";
import { clamp, randomInt } from "./utils";

const OFFSETS: Record<HarmonyScheme, number[]> = {
  analogous: [-36, -18, 0, 18, 36],
  complementary: [0, 180, 14, 166, 346],
  triadic: [0, 120, 240, 60, 180],
  split: [0, 150, 210, 30, 330],
  monochrome: [0, 0, 0, 0, 0],
};

const ALL_SCHEMES: HarmonyScheme[] = ["analogous", "complementary", "triadic", "split"];

export function generatePaletteWithLocks(
  current: string[],
  locked: boolean[],
  forcedScheme?: HarmonyScheme
): { colors: string[]; scheme: HarmonyScheme } {
  const scheme = forcedScheme ?? ALL_SCHEMES[randomInt(0, ALL_SCHEMES.length - 1)];
  const offsets = OFFSETS[scheme];
  const firstLockedIdx = locked.findIndex((v) => v);
  const lockedHex =
    firstLockedIdx >= 0 ? normalizeHex(current[firstLockedIdx] || "") : null;
  const baseHsl = lockedHex
    ? hexToHsl(lockedHex)!
    : { h: randomInt(0, 359), s: randomInt(55, 85), l: randomInt(44, 60) };
  const steps = scheme === "monochrome" ? [-30, -15, 0, 15, 30] : [-14, -6, 2, 10, 0];
  const colors: string[] = [];

  for (let i = 0; i < 5; i++) {
    if (locked[i] && normalizeHex(current[i] || "")) {
      colors.push(normalizeHex(current[i])!);
      continue;
    }
    const offset = offsets[i % offsets.length];
    const hue = baseHsl.h + offset + randomInt(-4, 4);
    const sat = clamp(baseHsl.s + randomInt(-10, 10), 22, 95);
    const light = clamp(baseHsl.l + (steps[i] ?? 0) + randomInt(-4, 4), 14, 90);
    colors.push(hslToHex(hue, sat, light));
  }

  return { colors, scheme };
}

export function generateFreshPalette(scheme?: HarmonyScheme) {
  return generatePaletteWithLocks(["", "", "", "", ""], [false, false, false, false, false], scheme);
}

export function generateMoodPalette(moodId: string, baseHex?: string | null) {
  const mood = AI_MOODS.find((m) => m.id === moodId) ?? AI_MOODS[0];
  const scheme = mood.schemes[randomInt(0, mood.schemes.length - 1)];
  const offsets = OFFSETS[scheme];
  const baseHslParsed = baseHex ? hexToHsl(baseHex) : null;
  const hue = baseHslParsed ? baseHslParsed.h : randomInt(mood.hueRange[0], mood.hueRange[1]);
  const sat = randomInt(mood.satRange[0], mood.satRange[1]);
  const light = randomInt(mood.lightRange[0], mood.lightRange[1]);
  const colors: string[] = [];

  for (let i = 0; i < 5; i++) {
    const h = hue + offsets[i % offsets.length] + randomInt(-3, 3);
    const s = clamp(sat + randomInt(-6, 6), 15, 95);
    const l = clamp(light + (mood.steps[i] ?? 0) + randomInt(-3, 3), 10, 94);
    colors.push(hslToHex(h, s, l));
  }

  return {
    colors,
    scheme,
    schemeLabel: HARMONY_LABELS[scheme],
    explanation: `${mood.explanation} هارمونی انتخابی: ${HARMONY_LABELS[scheme]}.`,
    mood,
  };
}
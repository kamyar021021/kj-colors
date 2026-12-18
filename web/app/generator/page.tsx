import type { Metadata } from "next";
import { PaletteGenerator } from "@/components/palette-generator";
import { normalizeHex } from "@/lib/color";

export const metadata: Metadata = { title: "پالت‌ساز حرفه‌ای" };

export default async function GeneratorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.colors) ? String(sp.colors[0] ?? "") : String(sp.colors ?? "");
  const initialColors = raw
    .split(",")
    .map((h) => normalizeHex(h))
    .filter(Boolean) as string[];

  return <PaletteGenerator initialColors={initialColors} />;
}
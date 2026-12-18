import { NextRequest, NextResponse } from "next/server";
import { aiGenerateNovelColors } from "@/lib/ai/color-server";
import { hexToLab, labToHex } from "@/lib/ai/lab";
import { normalizeHex } from "@/lib/color";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function generateNearColors(hex: string, count: number): string[] {
  const lab = hexToLab(hex);
  if (!lab) return [];
  const colors: string[] = [];
  const seen = new Set<string>([hex.toUpperCase()]);
  for (let i = 0; i < count * 8 && colors.length < count; i++) {
    const newLab: [number, number, number] = [
      Math.max(0, Math.min(100, lab[0] + (Math.random() - 0.5) * 14)),
      lab[1] + (Math.random() - 0.5) * 22,
      lab[2] + (Math.random() - 0.5) * 22,
    ];
    const newHex = labToHex(newLab);
    if (newHex && !seen.has(newHex)) {
      seen.add(newHex);
      colors.push(newHex);
    }
  }
  return colors;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 400 });
    }
    const mode = String((body as any).mode ?? "near");
    const count = Math.min(12, Math.max(1, parseInt(String((body as any).count ?? 6), 10) || 6));

    if (mode === "near") {
      const hex = normalizeHex(String((body as any).hex ?? ""));
      if (!hex) return NextResponse.json({ error: "کد رنگ معتبر نیست" }, { status: 400 });
      return NextResponse.json({ colors: generateNearColors(hex, count), mode: "near" });
    }

    if (mode === "novel") {
      const colors = await aiGenerateNovelColors(count);
      if (colors) return NextResponse.json({ colors, mode: "novel" });
      // fallback بدون مدل
      const random: string[] = [];
      for (let i = 0; i < count; i++) {
        random.push(
          labToHex([
            Math.random() * 100,
            (Math.random() - 0.5) * 120,
            (Math.random() - 0.5) * 120,
          ])
        );
      }
      return NextResponse.json({ colors: random, mode: "fallback-random" });
    }

    return NextResponse.json({ error: "حالت نامعتبر" }, { status: 400 });
  } catch (err) {
    console.error("AI color error:", err);
    return NextResponse.json({ error: "خطا در تولید رنگ" }, { status: 500 });
  }
}
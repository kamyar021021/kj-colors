import { NextRequest, NextResponse } from "next/server";
import { aiGeneratePalettes } from "@/lib/ai/palette-server";
import { normalizeHex } from "@/lib/color";
import { AI_MOODS } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 400 });
    }
    const moodId = String((body as any).mood ?? AI_MOODS[0].id);
    const rawSeeds = Array.isArray((body as any).seed) ? (body as any).seed : [];
    const seeds = rawSeeds
      .map((s: unknown) => normalizeHex(String(s)))
      .filter(Boolean) as string[];
    const count = Math.min(8, Math.max(1, parseInt(String((body as any).variants ?? 4), 10) || 4));

    const palettes = await aiGeneratePalettes(moodId, seeds, count);
    if (!palettes) {
      return NextResponse.json({ error: "مدل هوش مصنوعی در دسترس نیست" }, { status: 503 });
    }
    return NextResponse.json({ palettes });
  } catch (err) {
    console.error("AI palette error:", err);
    return NextResponse.json({ error: "خطا در تولید پالت" }, { status: 500 });
  }
}
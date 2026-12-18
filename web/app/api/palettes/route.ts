import { NextRequest, NextResponse } from "next/server";
import { createPalette, listPalettes } from "@/lib/data";
import { normalizeHex } from "@/lib/color";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listPalettes(24);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("API palettes GET error:", err);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "درخواست نامعتبر است" }, { status: 400 });
    }

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim().slice(0, 300);
    const rawColors = Array.isArray(body.colors) ? body.colors : [];
    const colors = Array.from(
      new Set(
        rawColors
          .map((c: unknown) => normalizeHex(String(c)))
          .filter(Boolean) as string[]
      )
    ).slice(0, 10);
    const rawTags = Array.isArray(body.tags) ? body.tags : [];
    const tags = rawTags
      .map((t: unknown) => String(t).trim())
      .filter(Boolean)
      .slice(0, 6);

    if (title.length < 2 || title.length > 80) {
      return NextResponse.json({ error: "عنوان باید بین ۲ تا ۸۰ کاراکتر باشد" }, { status: 400 });
    }
    if (colors.length < 2) {
      return NextResponse.json({ error: "حداقل ۲ رنگ معتبر لازم است" }, { status: 400 });
    }

    const slug = await createPalette({ title, description, colors, tags });
    return NextResponse.json({ slug }, { status: 201 });
  } catch (err) {
    console.error("API palettes POST error:", err);
    return NextResponse.json({ error: "خطا در ذخیره پالت" }, { status: 500 });
  }
}
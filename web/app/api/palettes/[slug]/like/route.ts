import { NextResponse } from "next/server";
import { likePalette } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const likes = await likePalette(slug);
    if (likes === null) {
      return NextResponse.json({ error: "پالت پیدا نشد" }, { status: 404 });
    }
    return NextResponse.json({ likes });
  } catch (err) {
    console.error("Like error:", err);
    return NextResponse.json({ error: "خطا در ثبت لایک" }, { status: 500 });
  }
}
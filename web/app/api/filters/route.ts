import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [cats, contrasts, moods] = await Promise.all([
    sql`SELECT DISTINCT category FROM colors WHERE category <> '' ORDER BY category`,
    sql`SELECT DISTINCT contrast_level FROM colors WHERE contrast_level <> '' ORDER BY contrast_level`,
    sql`SELECT DISTINCT mood FROM colors WHERE mood <> '' ORDER BY mood LIMIT 200`,
  ]);

  return NextResponse.json({
    categories: cats.map((r: any) => r.category),
    contrasts: contrasts.map((r: any) => r.contrast_level),
    moods: moods.map((r: any) => r.mood),
  });
}
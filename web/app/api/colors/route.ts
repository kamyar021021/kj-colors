import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const FAMILY_SQL: Record<string, string> = {
  red: "(saturation >= 12 AND (hue >= 345 OR hue < 15))",
  orange: "(saturation >= 12 AND hue >= 15 AND hue < 45)",
  yellow: "(saturation >= 12 AND hue >= 45 AND hue < 70)",
  green: "(saturation >= 12 AND hue >= 70 AND hue < 160)",
  cyan: "(saturation >= 12 AND hue >= 160 AND hue < 195)",
  blue: "(saturation >= 12 AND hue >= 195 AND hue < 250)",
  purple: "(saturation >= 12 AND hue >= 250 AND hue < 290)",
  pink: "(saturation >= 12 AND hue >= 290 AND hue < 345)",
  neutral: "saturation < 12",
};

const TONE_SQL: Record<string, string> = {
  dark: "lightness < 32",
  light: "lightness > 68",
  vivid: "saturation > 65",
  muted: "saturation < 35",
};

const SORT_SQL: Record<string, string> = {
  default: "id ASC",
  "lightness-asc": "lightness ASC, id ASC",
  "lightness-desc": "lightness DESC, id ASC",
  "saturation-desc": "saturation DESC, id ASC",
  "hue-asc": "hue ASC, id ASC",
  "name-asc": "name ASC",
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const family = searchParams.get("family") || "";
    const tone = searchParams.get("tone") || "";
    const sortParam = searchParams.get("sort") || "default";
    const sortKey = SORT_SQL[sortParam] ? sortParam : "default";
    const sortSql = SORT_SQL[sortKey];
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(96, Math.max(12, parseInt(searchParams.get("limit") || "48", 10) || 48));
    const offset = (page - 1) * limit;

    const params: (string | number)[] = [];
    const conditions: string[] = [];

    if (q) {
      params.push(`%${q}%`);
      const i = params.length;
      conditions.push(`(name ILIKE $${i} OR hex ILIKE $${i} OR keywords ILIKE $${i} OR mood ILIKE $${i} OR emotion ILIKE $${i})`);
    }
    if (family && FAMILY_SQL[family]) conditions.push(FAMILY_SQL[family]);
    if (tone && TONE_SQL[tone]) conditions.push(TONE_SQL[tone]);

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRows = (await sql.query(
      `SELECT COUNT(*)::int AS total FROM colors ${where}`,
      params
    )) as Array<{ total: number }>;
    const total = Number(countRows[0]?.total ?? 0);

    const dataParams = [...params, limit, offset];
    const rows = (await sql.query(
      `SELECT id, name, hex, category, description, emotion, personality, mood, symbolism, use_case, keywords,
              r, g, b, hue, saturation, lightness, contrast_level
       FROM colors
       ${where}
       ORDER BY ${sortSql}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    )) as unknown[];

    return NextResponse.json({ total, page, limit, items: rows });
  } catch (err) {
    console.error("API colors error:", err);
    return NextResponse.json({ error: "خطا در دریافت رنگ‌ها" }, { status: 500 });
  }
}
import { sql } from "./db";
import { normalizeHex } from "./color";
import type { ColorItem, Palette } from "./types";

type Row = Record<string, unknown>;

function toColor(row: Row): ColorItem {
  return {
    id: Number(row.id ?? 0),
    name: String(row.name ?? ""),
    hex: String(row.hex ?? "#000000"),
    category: String(row.category ?? ""),
    description: String(row.description ?? ""),
    emotion: String(row.emotion ?? ""),
    personality: String(row.personality ?? ""),
    mood: String(row.mood ?? ""),
    symbolism: String(row.symbolism ?? ""),
    use_case: String(row.use_case ?? ""),
    keywords: String(row.keywords ?? ""),
    r: Number(row.r ?? 0),
    g: Number(row.g ?? 0),
    b: Number(row.b ?? 0),
    hue: Number(row.hue ?? 0),
    saturation: Number(row.saturation ?? 0),
    lightness: Number(row.lightness ?? 0),
    contrast_level: String(row.contrast_level ?? ""),
  };
}

export async function getTotalColors(): Promise<number> {
  const rows = (await sql`SELECT COUNT(*)::int AS count FROM colors`) as unknown as Row[];
  return Number(rows[0]?.count ?? 0);
}

export async function getRandomColors(limit = 12): Promise<ColorItem[]> {
  const rows = (await sql`
    SELECT id, name, hex, category, contrast_level, mood, emotion, r, g, b, hue, saturation, lightness
    FROM colors
    ORDER BY random()
    LIMIT ${limit}
  `) as unknown as Row[];
  return rows.map(toColor);
}

export async function getColorByHex(hex: string): Promise<ColorItem | null> {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const rows = (await sql`SELECT * FROM colors WHERE hex = ${normalized} LIMIT 1`) as unknown as Row[];
  return rows[0] ? toColor(rows[0]) : null;
}

export async function getSimilarColors(color: ColorItem, limit = 8): Promise<ColorItem[]> {
  const rows = (await sql`
    SELECT *
    FROM colors
    WHERE hex <> ${color.hex}
    ORDER BY (
      POWER(LEAST(ABS(hue - ${color.hue}), 360 - ABS(hue - ${color.hue})), 2)
      + POWER(saturation - ${color.saturation}, 2) * 0.16
      + POWER(lightness - ${color.lightness}, 2) * 0.16
    ) ASC
    LIMIT ${limit}
  `) as unknown as Row[];
  return rows.map(toColor);
}

let palettesReady: Promise<void> | null = null;

async function ensurePalettesTable(): Promise<void> {
  if (!palettesReady) {
    palettesReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS palettes (
          id SERIAL PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          description TEXT DEFAULT '',
          colors JSONB NOT NULL,
          tags JSONB DEFAULT '[]'::jsonb,
          likes INT DEFAULT 0,
          created_at TIMESTAMPTZ DEFAULT now()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_palettes_created_at ON palettes(created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_palettes_likes ON palettes(likes DESC)`;
    })().catch((err) => {
      palettesReady = null;
      throw err;
    });
  }
  return palettesReady;
}

function toArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function rowToPalette(row: Row): Palette {
  return {
    slug: String(row.slug ?? ""),
    title: String(row.title ?? "پالت بی‌نام"),
    description: String(row.description ?? ""),
    colors: toArray(row.colors),
    tags: toArray(row.tags),
    likes: Number(row.likes ?? 0),
    curated: false,
  };
}

export async function listPalettes(limit = 24): Promise<Palette[]> {
  await ensurePalettesTable();
  const rows = (await sql`
    SELECT slug, title, description, colors, tags, likes
    FROM palettes
    ORDER BY created_at DESC
    LIMIT ${limit}
  `) as unknown as Row[];
  return rows.map(rowToPalette);
}

export async function getPaletteBySlug(slug: string): Promise<Palette | null> {
  await ensurePalettesTable();
  const rows = (await sql`
    SELECT slug, title, description, colors, tags, likes
    FROM palettes
    WHERE slug = ${slug}
    LIMIT 1
  `) as unknown as Row[];
  return rows[0] ? rowToPalette(rows[0]) : null;
}

export async function createPalette(input: {
  title: string;
  description: string;
  colors: string[];
  tags: string[];
}): Promise<string> {
  await ensurePalettesTable();
  const slug = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const rows = (await sql`
    INSERT INTO palettes (slug, title, description, colors, tags)
    VALUES (
      ${slug},
      ${input.title},
      ${input.description},
      ${JSON.stringify(input.colors)}::jsonb,
      ${JSON.stringify(input.tags)}::jsonb
    )
    RETURNING slug
  `) as unknown as Row[];
  return String(rows[0]?.slug ?? slug);
}

export async function likePalette(slug: string): Promise<number | null> {
  await ensurePalettesTable();
  const rows = (await sql`
    UPDATE palettes SET likes = likes + 1
    WHERE slug = ${slug}
    RETURNING likes
  `) as unknown as Row[];
  return rows[0] ? Number(rows[0].likes ?? 0) : null;
}
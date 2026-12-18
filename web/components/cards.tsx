"use client";

import Link from "next/link";
import type { ColorItem, Palette } from "@/lib/types";
import { cleanLabel, hexToPath, translateContrast } from "@/lib/utils";
import { paletteToCss } from "@/lib/color";
import { AddToPaletteButton, CopyButton, UsePaletteButton } from "./ui";
import { IconPlus } from "./icons";

export function ColorCard({ color }: { color: ColorItem }) {
  const href = `/colors/${hexToPath(color.hex)}`;
  const contrast = translateContrast(color.contrast_level);
  const category = cleanLabel(color.category, 18);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-xl">
      <Link href={href} className="relative block h-28" style={{ background: color.hex }}>
        <span className="swatch-shade absolute inset-0" />
        <span dir="ltr" className="mono absolute bottom-2 right-2 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-bold text-white backdrop-blur">
          {color.hex}
        </span>
      </Link>
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <Link href={href} dir="ltr" title={color.name} className="block truncate text-right text-sm font-bold text-fg hover:text-blue-500">
            {color.name}
          </Link>
          <div dir="ltr" className="mono mt-1 text-right text-[11px] text-muted">
            RGB({color.r}, {color.g}, {color.b})
          </div>
          <div className="mt-2 flex h-5 items-center gap-1.5 overflow-hidden">
            {contrast && <span className="shrink-0 rounded-md bg-input px-2 py-0.5 text-[10px] text-muted">{contrast}</span>}
            {category && <span dir="ltr" className="truncate rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-500">{category}</span>}
          </div>
        </div>
        <div className="mt-3 flex gap-1.5">
          <CopyButton text={color.hex} className="btn btn-secondary flex-1 px-2 py-1.5 text-[11px]">کپی</CopyButton>
          <AddToPaletteButton hex={color.hex} className="btn btn-primary flex-1 px-2 py-1.5 text-[11px]">
            <IconPlus className="h-3.5 w-3.5" />پالت
          </AddToPaletteButton>
        </div>
      </div>
    </article>
  );
}

export function ColorTile({ color }: { color: Pick<ColorItem, "id" | "name" | "hex" | "r" | "g" | "b"> }) {
  const href = `/color/${hexToPath(color.hex)}`;
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:border-line-strong">
      <Link href={href} className="block">
        <div className="relative h-24" style={{ background: color.hex }}>
          <span className="swatch-shade absolute inset-0" />
          <span dir="ltr" className="mono absolute bottom-2 right-2 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-bold text-white backdrop-blur">
            {color.hex}
          </span>
        </div>
        <div className="p-2.5">
          <div dir="ltr" className="truncate text-right text-xs font-bold text-fg">{color.name}</div>
          <div dir="ltr" className="mono mt-1 text-right text-[10px] text-subtle">RGB({color.r},{color.g},{color.b})</div>
        </div>
      </Link>
      <CopyButton text={color.hex} iconOnly className="absolute left-2 top-2 rounded-lg bg-black/45 p-1.5 text-white backdrop-blur hover:bg-black/70" />
    </div>
  );
}

export function PaletteCard({ palette }: { palette: Palette }) {
  const href = `/palettes/${palette.slug}`;
  const generatorHref = `/generator?colors=${palette.colors.map((c) => hexToPath(c)).join(",")}`;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={href} className="block truncate text-sm font-extrabold text-fg hover:text-blue-500">{palette.title}</Link>
          {palette.description && <p className="clamp-2 mt-1 text-[11px] leading-5 text-muted">{palette.description}</p>}
        </div>
        {typeof palette.likes === "number" && palette.likes > 0 && (
          <span className="shrink-0 rounded-full bg-input px-2 py-1 text-[10px] text-muted">
            {palette.likes.toLocaleString("fa-IR")} ❤
          </span>
        )}
      </div>

      <div className="mt-3 flex h-24 overflow-hidden rounded-xl border border-line">
        {palette.colors.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {palette.tags.slice(0, 3).map((t) => <span key={t} className="chip py-0.5 text-[10px]">{t}</span>)}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <Link href={href} className="btn btn-secondary px-2.5 py-1.5 text-[11px]">مشاهده</Link>
        <Link href={generatorHref} className="btn btn-secondary px-2.5 py-1.5 text-[11px]">پالت‌ساز</Link>
        <UsePaletteButton colors={palette.colors} className="btn btn-primary px-2.5 py-1.5 text-[11px]">استفاده</UsePaletteButton>
        <CopyButton text={paletteToCss(palette.colors)} label="CSS" className="btn btn-ghost px-2 py-1.5 text-[11px]">CSS</CopyButton>
      </div>
    </article>
  );
}
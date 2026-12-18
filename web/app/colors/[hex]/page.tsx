import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getColorByHex, getSimilarColors } from "@/lib/data";
import {
  contrastRatio,
  getHarmonies,
  hexToRgb,
  rgbToCmyk,
  rgbToHsl,
  wcag,
  normalizeHex,
} from "@/lib/color";
import { ColorTile } from "@/components/cards";
import { AddToPaletteButton, CodeBlock, CopyButton } from "@/components/ui";
import { IconChevronLeft } from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ hex: string }>;
}): Promise<Metadata> {
  const { hex } = await params;
  const n = normalizeHex(hex);
  return { title: n ? `رنگ ${n}` : "جزئیات رنگ" };
}

export const dynamic = "force-dynamic";

export default async function ColorPage({
  params,
}: {
  params: Promise<{ hex: string }>;
}) {
  const { hex } = await params;
  const normalized = normalizeHex(hex);
  if (!normalized) notFound();

  const rgb = hexToRgb(normalized)!;
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  let color = await getColorByHex(normalized).catch(() => null);

  if (!color) {
    const contrastLevel =
      hsl.l < 32 ? "Dark" : hsl.l > 68 ? "Light" : "Medium";
    color = {
      id: 0,
      name: `رنگ ${normalized}`,
      hex: normalized,
      category: "رنگ سفارشی",
      description: "",
      emotion: "",
      personality: "",
      mood: "",
      symbolism: "",
      use_case: "",
      keywords: "",
      r: rgb.r,
      g: rgb.g,
      b: rgb.b,
      hue: hsl.h,
      saturation: hsl.s,
      lightness: hsl.l,
      contrast_level: contrastLevel,
    };
  }

  const similar = await getSimilarColors(color, 8).catch(() => []);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
  const crWhite = contrastRatio(color.hex, "#FFFFFF");
  const crBlack = contrastRatio(color.hex, "#000000");
  const harmonies = getHarmonies(color.hex);
  const cssVars = `--color: ${color.hex};\n--color-rgb: ${rgb.r}, ${rgb.g}, ${rgb.b};\n--color-hsl: ${hsl.h}, ${hsl.s}%, ${hsl.l}%;`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/colors"
        className="mb-5 inline-flex items-center gap-1 text-xs text-muted hover:text-fg"
      >
        <IconChevronLeft className="h-4 w-4 rotate-180" />
        بازگشت به کاوش رنگ‌ها
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-line">
          <div
            className="relative flex h-72 flex-col justify-between p-5"
            style={{ background: color.hex }}
          >
            <span className="w-fit rounded-full bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur">
              {color.contrast_level ? `تون: ${color.contrast_level}` : "رنگ"}
            </span>
            <div className="flex items-end justify-between gap-3">
              <span
                dir="ltr"
                className="mono rounded-xl bg-black/55 px-3 py-1.5 text-base font-black text-white backdrop-blur"
              >
                {color.hex}
              </span>
              <CopyButton
                text={color.hex}
                label="HEX"
                className="btn bg-black/55 text-white backdrop-blur hover:bg-black/70"
              >
                کپی HEX
              </CopyButton>
            </div>
          </div>

          <div className="space-y-4 border-t border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 dir="ltr" className="text-right text-xl font-black text-fg">
                  {color.name}
                </h1>
                <p className="mt-1 text-xs text-muted">
                  {color.category || "رنگ"}
                </p>
              </div>
              <AddToPaletteButton hex={color.hex} className="btn btn-primary" />
            </div>

            {color.description && (
              <p dir="ltr" className="text-right text-xs leading-6 text-muted">
                {color.description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { l: "RGB", v: `${rgb.r}, ${rgb.g}, ${rgb.b}` },
                { l: "HSL", v: `${hsl.h}°, ${hsl.s}%, ${hsl.l}%` },
                { l: "CMYK", v: `${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%` },
                { l: "Hue", v: `${Math.round(color.hue)}°` },
              ].map((x) => (
                <div
                  key={x.l}
                  className="rounded-xl border border-line bg-input p-2.5"
                >
                  <div className="text-[10px] text-subtle">{x.l}</div>
                  <div
                    dir="ltr"
                    className="mono mt-1 text-right text-xs font-bold text-fg"
                  >
                    {x.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="surface p-5">
            <h2 className="text-sm font-extrabold text-fg">کنتراست WCAG</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[
                { bg: "#FFFFFF", label: "روی سفید", cr: crWhite, fgText: "#111827" },
                { bg: "#000000", label: "روی مشکی", cr: crBlack, fgText: "#FFFFFF" },
              ].map((x) => {
                const w = wcag(x.cr);
                return (
                  <div key={x.label} className="rounded-2xl border border-line p-3">
                    <div
                      className="mb-2 rounded-xl p-3 text-center text-xs font-bold"
                      style={{ background: x.bg, color: x.fgText }}
                    >
                      متن نمونه {x.label}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">{x.label}</span>
                      <span dir="ltr" className="mono font-bold text-fg">
                        {x.cr.toFixed(2)}:1
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className={`chip py-0.5 text-[10px] ${w.aaNormal ? "chip-active" : ""}`}>
                        AA متن
                      </span>
                      <span className={`chip py-0.5 text-[10px] ${w.aaaNormal ? "chip-active" : ""}`}>
                        AAA متن
                      </span>
                      <span className={`chip py-0.5 text-[10px] ${w.aaLarge ? "chip-active" : ""}`}>
                        AA بزرگ
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface p-5">
            <h2 className="text-sm font-extrabold text-fg">هارمونی‌های رنگی</h2>
            <div className="mt-3 space-y-3">
              {harmonies.map((h) => (
                <div key={h.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted">
                    <span>{h.label}</span>
                    <span dir="ltr" className="mono">
                      {h.colors.length} رنگ
                    </span>
                  </div>
                  <div className="flex h-10 overflow-hidden rounded-xl border border-line">
                    <div
                      className="flex-1"
                      style={{ background: color.hex }}
                      title={color.hex}
                    />
                    {h.colors.map((c) => (
                      <CopyButton
                        key={c}
                        text={c}
                        className="flex-1 cursor-pointer border-l border-black/10 p-0"
                      >
                        <span className="sr-only">{c}</span>
                      </CopyButton>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <CodeBlock label="متغیرهای CSS" code={cssVars} />
        </div>
      </div>

      {(color.emotion ||
        color.personality ||
        color.mood ||
        color.use_case ||
        color.symbolism ||
        color.keywords) && (
        <div className="surface mt-6 grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { l: "احساس (Emotion)", v: color.emotion },
            { l: "شخصیت (Personality)", v: color.personality },
            { l: "مود (Mood)", v: color.mood },
            { l: "کاربرد (Use Case)", v: color.use_case },
            { l: "نمادشناسی", v: color.symbolism },
            { l: "کلمات کلیدی", v: color.keywords },
          ]
            .filter((x) => x.v)
            .map((x) => (
              <div
                key={x.l}
                className="rounded-xl border border-line bg-input p-3"
              >
                <div className="text-[10px] text-subtle">{x.l}</div>
                <div dir="ltr" className="mt-1 text-right text-xs leading-5 text-fg">
                  {x.v}
                </div>
              </div>
            ))}
        </div>
      )}

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-extrabold text-fg">رنگ‌های مشابه</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {similar.map((s) => (
              <ColorTile key={s.id} color={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
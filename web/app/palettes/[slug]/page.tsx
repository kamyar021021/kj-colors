import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CURATED_PALETTES } from "@/lib/constants";
import { getPaletteBySlug } from "@/lib/data";
import { hexToPath } from "@/lib/utils";
import { paletteToCss, paletteToJson, paletteToTailwind } from "@/lib/color";
import { CodeBlock, CopyButton, LikeButton, UsePaletteButton } from "@/components/ui";
import { IconChevronLeft, IconWand } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const curated = CURATED_PALETTES.find((p) => p.slug === slug);
  if (curated) return { title: curated.title };
  const dbPalette = await getPaletteBySlug(slug).catch(() => null);
  return { title: dbPalette?.title || "جزئیات پالت" };
}

export default async function PaletteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curated = CURATED_PALETTES.find((p) => p.slug === slug);
  const palette = curated ?? (await getPaletteBySlug(slug).catch(() => null));
  if (!palette) notFound();

  const generatorHref = `/generator?colors=${palette.colors.map((c) => hexToPath(c)).join(",")}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/palettes" className="mb-5 inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <IconChevronLeft className="h-4 w-4 rotate-180" />
        بازگشت به گالری پالت‌ها
      </Link>

      <div className="surface overflow-hidden">
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-fg">{palette.title}</h1>
              {palette.description && <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">{palette.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {palette.tags.map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!curated && typeof palette.likes === "number" && (
                <LikeButton slug={palette.slug} initialLikes={palette.likes} />
              )}
              <UsePaletteButton colors={palette.colors} className="btn btn-primary" />
              <Link href={generatorHref} className="btn btn-secondary">
                <IconWand className="h-4 w-4" />
                باز کردن در پالت‌ساز
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {palette.colors.map((hex, idx) => (
            <div key={`${hex}-${idx}`} className="flex flex-col border-t border-line sm:border-l">
              <Link href={`/colors/${hexToPath(hex)}`} className="relative block h-44 sm:h-56" style={{ background: hex }}>
                <span className="swatch-shade absolute inset-0" />
                <span dir="ltr" className="mono absolute bottom-2 right-2 rounded-lg bg-black/55 px-2 py-1 text-xs font-bold text-white backdrop-blur">
                  {hex}
                </span>
              </Link>
              <div className="flex items-center justify-between gap-2 bg-surface p-2.5">
                <CopyButton text={hex} label={hex} className="btn btn-secondary flex-1 px-2 py-1.5 text-[11px]">کپی</CopyButton>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <CodeBlock label="CSS Variables" code={paletteToCss(palette.colors)} />
        <CodeBlock label="Tailwind" code={paletteToTailwind(palette.colors)} />
      </div>
      <div className="mt-4">
        <CodeBlock label="JSON" code={paletteToJson(palette.colors)} />
      </div>
    </div>
  );
}
"use client";

import { useCallback, useEffect, useState } from "react";
import type { HarmonyScheme } from "@/lib/types";
import { CURATED_PALETTES, HARMONY_LABELS } from "@/lib/constants";
import { generateFreshPalette, generatePaletteWithLocks } from "@/lib/palette-engine";
import { hexToRgb, normalizeHex, paletteToCss, paletteToJson, paletteToTailwind } from "@/lib/color";
import { usePalette, useToast, SavePaletteModal } from "./providers";
import { CodeBlock, CopyButton } from "./ui";
import { IconLock, IconPalette, IconPlus, IconShuffle, IconUnlock, IconWand } from "./icons";

const SCHEMES: Array<{ id: HarmonyScheme | "random"; label: string }> = [
  { id: "random", label: "تصادفی" },
  { id: "analogous", label: "مشابه" },
  { id: "complementary", label: "مکمل" },
  { id: "triadic", label: "سه‌گانه" },
  { id: "split", label: "مکمل شکاف‌دار" },
  { id: "monochrome", label: "تک‌رنگ" },
];

export function PaletteGenerator({ initialColors }: { initialColors: string[] }) {
  const { addColor, setPaletteColors } = usePalette();
  const { showToast } = useToast();

  const [colors, setColors] = useState<string[]>(() => {
    if (initialColors.length >= 5) return initialColors.slice(0, 5);
    const base = generateFreshPalette().colors;
    return [...initialColors, ...base.slice(initialColors.length)].slice(0, 5);
  });
  const [locks, setLocks] = useState<boolean[]>([false, false, false, false, false]);
  const [scheme, setScheme] = useState<HarmonyScheme | "random">("random");
  const [tab, setTab] = useState<"css" | "tailwind" | "json">("css");
  const [saveOpen, setSaveOpen] = useState(false);

  const regenerate = useCallback(
    (forced?: HarmonyScheme) => {
      const forcedScheme = forced ?? (scheme === "random" ? undefined : scheme);
      const next = generatePaletteWithLocks(colors, locks, forcedScheme);
      setColors(next.colors);
    },
    [colors, locks, scheme]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.code !== "Space") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      e.preventDefault();
      regenerate();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [regenerate]);

  function updateColor(idx: number, value: string) {
    setColors((prev) => prev.map((c, i) => (i === idx ? value : c)));
  }

  function commitColor(idx: number) {
    const n = normalizeHex(colors[idx]);
    if (!n) {
      showToast("کد رنگ معتبر نیست", "error");
      return;
    }
    setColors((prev) => prev.map((c, i) => (i === idx ? n : c)));
  }

  const codeText =
    tab === "css" ? paletteToCss(colors) : tab === "tailwind" ? paletteToTailwind(colors) : paletteToJson(colors);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-fg">پالت‌ساز حرفه‌ای</h1>
          <p className="mt-1 text-xs text-muted">
            هر رنگ را قفل کن تا با فشردن <kbd className="rounded border border-line bg-input px-1.5 py-0.5 text-[10px]">Space</kbd> فقط رنگ‌های آزاد تغییر کنند.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scheme}
            onChange={(e) => setScheme(e.target.value as HarmonyScheme | "random")}
            className="input-base w-auto text-xs"
          >
            {SCHEMES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <button type="button" onClick={() => regenerate()} className="btn btn-primary">
            <IconShuffle className="h-4 w-4" />
            تولید مجدد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {colors.map((hex, idx) => {
          const rgb = hexToRgb(hex);
          return (
            <div key={idx} className="surface flex flex-col overflow-hidden">
              <div className="relative flex h-36 items-end p-3 sm:h-48" style={{ background: hex }}>
                <span className="swatch-shade absolute inset-0" />
                <button
                  type="button"
                  onClick={() => setLocks((prev) => prev.map((l, i) => (i === idx ? !l : l)))}
                  className={`absolute top-2.5 left-2.5 rounded-xl border border-white/20 p-2 text-xs font-bold backdrop-blur transition ${
                    locks[idx] ? "bg-white text-slate-900" : "bg-black/45 text-white hover:bg-black/65"
                  }`}
                  title={locks[idx] ? "باز کردن قفل" : "قفل کردن رنگ"}
                >
                  {locks[idx] ? <IconLock className="h-4 w-4" /> : <IconUnlock className="h-4 w-4" />}
                </button>
                <span dir="ltr" className="mono absolute bottom-2.5 right-2.5 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-bold text-white backdrop-blur">
                  {hex}
                </span>
              </div>

              <div className="space-y-2 p-3">
                <input
                  defaultValue={hex}
                  key={`${idx}-${hex}`}
                  onBlur={(e) => { updateColor(idx, e.target.value); commitColor(idx); }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateColor(idx, e.currentTarget.value);
                      commitColor(idx);
                      e.currentTarget.blur();
                    }
                  }}
                  dir="ltr"
                  className="input-base mono text-center text-xs"
                />
                <div dir="ltr" className="mono text-center text-[10px] text-subtle">
                  {rgb ? `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})` : ""}
                </div>
                <div className="flex gap-1.5">
                  <CopyButton text={hex} className="btn btn-secondary flex-1 px-2 py-1.5 text-[11px]">کپی</CopyButton>
                  <button type="button" onClick={() => addColor(hex)} className="btn btn-primary flex-1 px-2 py-1.5 text-[11px]">
                    <IconPlus className="h-3.5 w-3.5" />پالت
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="surface space-y-4 p-5">
          <h2 className="text-sm font-extrabold text-fg">پالت‌های آماده برای شروع</h2>
          <div className="space-y-2">
            {CURATED_PALETTES.slice(0, 5).map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => { setColors(p.colors); setLocks([false, false, false, false, false]); showToast(`پالت «${p.title}» بارگذاری شد`, "success"); }}
                className="flex w-full items-center gap-3 rounded-2xl border border-line bg-input p-2.5 text-right transition hover:border-line-strong"
              >
                <div className="flex h-8 w-28 shrink-0 overflow-hidden rounded-lg border border-line">
                  {p.colors.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-fg">{p.title}</div>
                  <div className="truncate text-[10px] text-subtle">{p.tags.join(" • ")}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setPaletteColors(colors)} className="btn btn-secondary text-xs">
              <IconPalette className="h-4 w-4" />
              ارسال به پالت من
            </button>
            <button type="button" onClick={() => setSaveOpen(true)} className="btn btn-primary text-xs">
              <IconWand className="h-4 w-4" />
              ذخیره و ساخت لینک
            </button>
            <button type="button" onClick={() => regenerate("analogous")} className="btn btn-ghost text-xs">
              مشابه
            </button>
            <button type="button" onClick={() => regenerate("complementary")} className="btn btn-ghost text-xs">
              مکمل
            </button>
            <button type="button" onClick={() => regenerate("triadic")} className="btn btn-ghost text-xs">
              سه‌گانه
            </button>
          </div>
        </div>

        <div>
          <div className="mb-2 flex gap-1.5">
            {(["css", "tailwind", "json"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`chip ${tab === t ? "chip-active" : ""}`}>
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <CodeBlock code={codeText} label={tab.toUpperCase()} />
        </div>
      </div>

      {saveOpen && <SavePaletteModal colors={colors} onClose={() => setSaveOpen(false)} />}
    </div>
  );
}
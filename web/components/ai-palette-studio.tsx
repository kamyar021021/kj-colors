"use client";

import { useEffect, useState } from "react";
import { AI_MOODS } from "@/lib/constants";
import { generateMoodPalette } from "@/lib/palette-engine";
import { normalizeHex, paletteToCss } from "@/lib/color";
import { usePalette, useToast, SavePaletteModal } from "./providers";
import { CodeBlock, CopyButton } from "./ui";
import { IconPlus, IconShuffle, IconWand, IconSparkles, IconX } from "./icons";

type PaletteVariant = { colors: string[]; schemeLabel?: string; explanation?: string };

const MAX_SEEDS = 3;

function sanitizeHexInput(value: string): string {
  return value
    .replace(/[^0-9a-fA-F]/g, "")
    .toUpperCase()
    .slice(0, 6);
}

export function AiPaletteStudio() {
  const { addColor, setPaletteColors } = usePalette();
  const { showToast } = useToast();

  const [moodId, setMoodId] = useState(AI_MOODS[0].id);
  const [seeds, setSeeds] = useState<string[]>([]);
  const [seedDraft, setSeedDraft] = useState("");
  const [variants, setVariants] = useState<PaletteVariant[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [engine, setEngine] = useState<"ai" | "fallback">("fallback");
  const [loading, setLoading] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);

  const [hexDraft, setHexDraft] = useState("");
  const [generatedColors, setGeneratedColors] = useState<string[]>([]);
  const [colorLoading, setColorLoading] = useState(false);
  const [colorMode, setColorMode] = useState<"near" | "novel" | "">("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/ai/palette", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mood: AI_MOODS[0].id, seed: [], variants: 4 }),
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled && Array.isArray(data.palettes) && data.palettes.length) {
          setVariants(data.palettes.map((colors: string[]) => ({ colors })));
          setEngine("ai");
          return;
        }
      } catch {}
      if (!cancelled) {
        const r = generateMoodPalette(AI_MOODS[0].id);
        setVariants([{ colors: r.colors, schemeLabel: r.schemeLabel, explanation: r.explanation }]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function fallbackGenerate(): PaletteVariant[] {
    const cleanBase = seeds[0] ?? null;
    const r = generateMoodPalette(moodId, cleanBase);
    return [{ colors: r.colors, schemeLabel: r.schemeLabel, explanation: r.explanation }];
  }

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/palette", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: moodId,
          seed: seeds,
          variants: 4,
        }),
      });

      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      if (!Array.isArray(data.palettes) || data.palettes.length === 0) {
        throw new Error("Empty response");
      }
      setVariants(data.palettes.map((colors: string[]) => ({ colors })));
      setActiveIdx(0);
      setEngine("ai");
      showToast("پالت جدید با هوش مصنوعی تولید شد", "success");
    } catch {
      const fb = fallbackGenerate();
      setVariants(fb);
      setActiveIdx(0);
      setEngine("fallback");
      showToast("موتور جایگزین (الگوریتمی) استفاده شد", "info");
    } finally {
      setLoading(false);
    }
  }

  async function generateColors(mode: "near" | "novel") {
    const hex = hexDraft.length === 6 ? normalizeHex("#" + hexDraft) : null;
    if (mode === "near" && !hex) {
      showToast("کد رنگ معتبر نیست", "error");
      return;
    }
    setColorLoading(true);
    setColorMode(mode);
    try {
      const res = await fetch("/api/ai/color", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, hex: hex ?? undefined, count: 6 }),
      });
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      setGeneratedColors(data.colors ?? []);
      showToast(`${data.colors?.length ?? 0} رنگ تولید شد`, "success");
    } catch {
      showToast("تولید رنگ ناموفق بود", "error");
      setGeneratedColors([]);
    } finally {
      setColorLoading(false);
    }
  }

  function handleSeedDraftChange(value: string) {
    const clean = sanitizeHexInput(value);

    if (clean.length === 6) {
      const hex = "#" + clean;
      if (seeds.includes(hex)) {
        setSeedDraft("");
        showToast("این رنگ قبلاً اضافه شده است", "info");
        return;
      }
      if (seeds.length >= MAX_SEEDS) {
        setSeedDraft("");
        showToast("حداکثر ۳ رنگ پایه می‌توانید وارد کنید", "error");
        return;
      }
      setSeeds([...seeds, hex]);
      setSeedDraft("");
      return;
    }

    setSeedDraft(clean);
  }

  function removeSeed(hex: string) {
    setSeeds((prev) => prev.filter((s) => s !== hex));
  }

  function handleSeedKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && seedDraft === "" && seeds.length > 0) {
      e.preventDefault();
      setSeeds((prev) => prev.slice(0, -1));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (!loading) generate();
    }
  }

  const current = variants[activeIdx];
  const seedsFull = seeds.length >= MAX_SEEDS;

  return (
    <div className="space-y-6">
      {/* === استودیو پالت === */}
      <div className="surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-fg">استودیو پالت هوشمند</h2>
            <p className="mt-1 text-xs text-muted">
              یک حس انتخاب کن (و در صورت تمایل تا ۳ رنگ پایه بده) تا مدل شبکه عصبی پالت هماهنگ بسازد.
            </p>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="btn btn-primary px-5 py-3"
          >
            <IconWand className="h-4 w-4" />
            {loading ? "در حال تولید..." : "تولید پالت"}
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AI_MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMoodId(m.id)}
              className={`rounded-2xl border p-3.5 text-right transition ${
                moodId === m.id
                  ? "border-blue-500/60 bg-blue-500/10"
                  : "border-line bg-input hover:border-line-strong"
              }`}
            >
              <div className="text-xs font-extrabold text-fg">{m.label}</div>
              <div className="mt-1 text-[10px] text-muted">{m.description}</div>
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-line bg-input px-3 py-2">
            <span className="whitespace-nowrap text-xs text-muted">
              رنگ پایه ({seeds.length}/{MAX_SEEDS}):
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {seeds.map((hex) => (
                <span
                  key={hex}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] text-fg"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/20"
                    style={{ background: hex }}
                  />
                  <span dir="ltr" className="mono">
                    {hex}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSeed(hex)}
                    className="ml-0.5 rounded-full p-0.5 text-muted hover:bg-hover hover:text-fg"
                    aria-label={`حذف ${hex}`}
                  >
                    <IconX className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {!seedsFull && (
                <input
                  value={seedDraft}
                  onChange={(e) => handleSeedDraftChange(e.target.value)}
                  onKeyDown={handleSeedKeyDown}
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="3B82F6"
                  maxLength={6}
                  className="mono w-20 bg-transparent text-xs text-fg outline-none placeholder:text-subtle"
                />
              )}
              {seedsFull && (
                <span className="text-[10px] text-subtle">حداکثر ۳ رنگ</span>
              )}
            </div>
          </div>

          {seeds.length > 0 && (
            <button
              type="button"
              onClick={() => setSeeds([])}
              className="btn btn-ghost text-[11px]"
            >
              پاک کردن همه
            </button>
          )}

          <span className={`chip ${engine === "ai" ? "chip-active" : ""}`}>
            {engine === "ai" ? (
              <>
                <IconSparkles className="h-3 w-3" />
                مدل هوش مصنوعی
              </>
            ) : (
              "موتور الگوریتمی"
            )}
          </span>
        </div>

        {current && (
          <>
            {variants.length > 1 && (
              <div className="mt-5 flex items-center justify-between gap-2">
                <span className="text-xs text-muted">
                  واریانت {activeIdx + 1} از {variants.length}
                </span>
                <div className="flex gap-1">
                  {variants.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      className={`h-2 w-6 rounded-full transition ${
                        i === activeIdx ? "bg-blue-500" : "bg-input border border-line"
                      }`}
                      aria-label={`واریانت ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {current.colors.map((hex, i) => (
                <div key={`${hex}-${i}`} className="overflow-hidden rounded-2xl border border-line bg-input">
                  <div className="relative h-28" style={{ background: hex }}>
                    <span className="swatch-shade absolute inset-0" />
                    <span
                      dir="ltr"
                      className="mono absolute bottom-2 right-2 rounded-lg bg-black/55 px-2 py-1 text-[11px] font-bold text-white backdrop-blur"
                    >
                      {hex}
                    </span>
                  </div>
                  <div className="flex gap-1.5 p-2">
                    <CopyButton text={hex} className="btn btn-secondary flex-1 px-2 py-1.5 text-[11px]">
                      کپی
                    </CopyButton>
                    <button
                      type="button"
                      onClick={() => addColor(hex)}
                      className="btn btn-primary px-2.5 py-1.5"
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {current.explanation && (
              <div className="mt-5 rounded-2xl border border-line bg-input p-4 text-xs leading-6 text-muted">
                <strong className="text-fg">توضیح: </strong>
                {current.explanation}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="btn btn-secondary text-xs"
              >
                <IconShuffle className="h-4 w-4" />
                نمونه دیگر
              </button>
              <button
                type="button"
                onClick={() => setPaletteColors(current.colors)}
                className="btn btn-secondary text-xs"
              >
                ارسال به پالت من
              </button>
              <button
                type="button"
                onClick={() => setSaveOpen(true)}
                className="btn btn-primary text-xs"
              >
                ذخیره پالت
              </button>
            </div>

            <div className="mt-5">
              <CodeBlock label="CSS پالت" code={paletteToCss(current.colors)} />
            </div>
          </>
        )}

        {saveOpen && current && (
          <SavePaletteModal colors={current.colors} onClose={() => setSaveOpen(false)} />
        )}
      </div>

      {/* === آزمایشگاه رنگ === */}
      <div className="surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-fg">آزمایشگاه رنگ</h2>
            <p className="mt-1 text-xs text-muted">
              یک رنگ بده تا رنگ‌های «مشابه» یا کاملاً «تازه» (خارج از بانک) تولید شود.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-line bg-input px-3 py-2">
            <span className="text-xs text-subtle">#</span>
            <input
              value={hexDraft}
              onChange={(e) => setHexDraft(sanitizeHexInput(e.target.value))}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              placeholder="21AEEA"
              maxLength={6}
              className="mono w-24 bg-transparent text-xs text-fg outline-none placeholder:text-subtle"
            />
          </div>
          <button
            type="button"
            onClick={() => generateColors("near")}
            disabled={colorLoading}
            className="btn btn-secondary text-xs"
          >
            {colorLoading && colorMode === "near" ? "در حال تولید..." : "تولید رنگ‌های مشابه"}
          </button>
          <button
            type="button"
            onClick={() => generateColors("novel")}
            disabled={colorLoading}
            className="btn btn-primary text-xs"
          >
            <IconSparkles className="h-4 w-4" />
            {colorLoading && colorMode === "novel" ? "در حال تولید..." : "تولید رنگ‌های تازه"}
          </button>
        </div>

        {generatedColors.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {generatedColors.map((hex) => (
              <div key={hex} className="overflow-hidden rounded-2xl border border-line bg-input">
                <div className="relative h-20" style={{ background: hex }}>
                  <span className="swatch-shade absolute inset-0" />
                </div>
                <div className="flex items-center justify-between gap-1 p-2">
                  <span dir="ltr" className="mono truncate text-[10px] font-bold text-fg">
                    {hex}
                  </span>
                  <div className="flex gap-1">
                    <CopyButton text={hex} iconOnly className="btn btn-ghost p-1" />
                    <button
                      type="button"
                      onClick={() => addColor(hex)}
                      className="btn btn-ghost p-1 text-blue-500"
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
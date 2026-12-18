"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  contrastRatio,
  hexToRgb,
  hslToHex,
  normalizeHex,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
  wcag,
} from "@/lib/color";
import { copyText } from "@/lib/utils";
import { usePalette, useToast } from "./providers";
import { CopyButton } from "./ui";
import { IconContrast, IconCode, IconImage, IconPlus } from "./icons";

type Tab = "contrast" | "converter" | "image";

export function ToolsWorkbench() {
  const [tab, setTab] = useState<Tab>("contrast");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-black text-fg">جعبه‌ابزار رنگ</h1>
      <p className="mt-1 text-xs text-muted">
        کنتراست‌سنج WCAG، تبدیل‌گر زنده رنگ و استخراج پالت از عکس — همه در
        مرورگر شما
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("contrast")}
          className={`btn ${tab === "contrast" ? "btn-primary" : "btn-secondary"}`}
        >
          <IconContrast className="h-4 w-4" />
          بررسی کنتراست WCAG
        </button>
        <button
          type="button"
          onClick={() => setTab("converter")}
          className={`btn ${tab === "converter" ? "btn-primary" : "btn-secondary"}`}
        >
          <IconCode className="h-4 w-4" />
          تبدیل‌گر رنگ
        </button>
        <button
          type="button"
          onClick={() => setTab("image")}
          className={`btn ${tab === "image" ? "btn-primary" : "btn-secondary"}`}
        >
          <IconImage className="h-4 w-4" />
          استخراج پالت از عکس
        </button>
      </div>

      <div className="mt-6">
        {tab === "contrast" && <ContrastTool />}
        {tab === "converter" && <ConverterTool />}
        {tab === "image" && <ImagePaletteTool />}
      </div>
    </div>
  );
}

function ContrastTool() {
  const [bg, setBg] = useState("#0F172A");
  const [fg, setFg] = useState("#F8FAFC");
  const bgHex = normalizeHex(bg) || "#000000";
  const fgHex = normalizeHex(fg) || "#FFFFFF";
  const ratio = contrastRatio(bgHex, fgHex);
  const w = wcag(ratio);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="surface space-y-4 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ColorInput label="رنگ پس‌زمینه" value={bg} onChange={setBg} />
          <ColorInput label="رنگ متن" value={fg} onChange={setFg} />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setBg(fgHex);
              setFg(bgHex);
            }}
            className="btn btn-secondary text-xs"
          >
            جابجایی رنگ‌ها
          </button>
          <button
            type="button"
            onClick={() => {
              setBg("#FFFFFF");
              setFg("#111827");
            }}
            className="btn btn-ghost text-xs"
          >
            سفید/مشکی
          </button>
          <button
            type="button"
            onClick={() => {
              setBg("#0F172A");
              setFg("#38BDF8");
            }}
            className="btn btn-ghost text-xs"
          >
            شب مدرن
          </button>
        </div>
      </div>

      <div className="surface space-y-4 p-5">
        <div
          className="rounded-2xl p-6 text-center transition-colors"
          style={{ background: bgHex, color: fgHex }}
        >
          <div className="text-lg font-black">
            نمونه متن بزرگ برای بررسی خوانایی
          </div>
          <p className="mt-2 text-xs opacity-90">
            این یک متن معمولی است تا کنتراست را روی پس‌زمینه انتخابی ببینی.
          </p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-line bg-input p-4">
          <span className="text-sm font-bold text-fg">نسبت کنتراست</span>
          <span dir="ltr" className="mono text-2xl font-black text-fg">
            {ratio.toFixed(2)}:1
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { l: "AA متن معمولی (4.5)", ok: w.aaNormal },
            { l: "AA متن بزرگ (3)", ok: w.aaLarge },
            { l: "AAA متن معمولی (7)", ok: w.aaaNormal },
            { l: "AAA متن بزرگ (4.5)", ok: w.aaaLarge },
          ].map((x) => (
            <div
              key={x.l}
              className={`rounded-xl border p-3 text-center text-[11px] font-bold ${
                x.ok
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                  : "border-red-500/25 bg-red-500/10 text-red-500"
              }`}
            >
              {x.ok ? "✓ قبول" : "✕ رد"}
              <div className="mt-1 text-[10px] font-normal opacity-80">
                {x.l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ConverterTool() {
  const [hex, setHex] = useState("#3B82F6");
  const normalized = normalizeHex(hex) || "#3B82F6";
  const rgb = hexToRgb(normalized)!;
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);

  function updateFromHsl(h: number, s: number, l: number) {
    setHex(hslToHex(h, s, l));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="surface space-y-4 p-5">
        <div
          className="h-28 rounded-2xl border border-line"
          style={{ background: normalized }}
        />
        <ColorInput label="کد HEX" value={hex} onChange={setHex} />

        <div className="grid grid-cols-3 gap-3">
          {(["r", "g", "b"] as const).map((ch) => (
            <label key={ch} className="block">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span className="uppercase">{ch}</span>
                <span dir="ltr" className="mono">
                  {rgb[ch]}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={rgb[ch]}
                onChange={(e) => {
                  const next = { ...rgb, [ch]: Number(e.target.value) };
                  setHex(rgbToHex(next.r, next.g, next.b));
                }}
                className="w-full accent-blue-500"
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { l: "H", v: hsl.h, max: 360, key: "h" },
            { l: "S", v: hsl.s, max: 100, key: "s" },
            { l: "L", v: hsl.l, max: 100, key: "l" },
          ].map((ch) => (
            <label key={ch.key} className="block">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span>{ch.l}</span>
                <span dir="ltr" className="mono">
                  {ch.v}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={ch.max}
                value={ch.v}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  updateFromHsl(
                    ch.key === "h" ? v : hsl.h,
                    ch.key === "s" ? v : hsl.s,
                    ch.key === "l" ? v : hsl.l
                  );
                }}
                className="w-full accent-blue-500"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="surface space-y-3 p-5">
        {[
          { l: "HEX", v: normalized },
          { l: "RGB", v: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
          { l: "HSL", v: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
          { l: "CMYK", v: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
        ].map((row) => (
          <div
            key={row.l}
            className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-input p-3"
          >
            <span className="text-xs font-bold text-muted">{row.l}</span>
            <span
              dir="ltr"
              className="mono flex-1 text-left text-xs font-bold text-fg"
            >
              {row.v}
            </span>
            <CopyButton
              text={row.v}
              className="btn btn-secondary px-2.5 py-1 text-[11px]"
            >
              کپی
            </CopyButton>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// استخراج پالت از تصویر — الگوریتم Median Cut + Lab Delta E
// ============================================================

type ExtractedColor = {
  hex: string;
  count: number;
  percentage: number;
  rgb: { r: number; g: number; b: number };
};

type Pixel = { r: number; g: number; b: number };

/** تبدیل sRGB به Lab (D65) برای محاسبهٔ فاصلهٔ ادراکی */
function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  let rn = r / 255;
  let gn = g / 255;
  let bn = b / 255;
  rn = rn > 0.04045 ? Math.pow((rn + 0.055) / 1.055, 2.4) : rn / 12.92;
  gn = gn > 0.04045 ? Math.pow((gn + 0.055) / 1.055, 2.4) : gn / 12.92;
  bn = bn > 0.04045 ? Math.pow((bn + 0.055) / 1.055, 2.4) : bn / 12.92;

  const X = (rn * 0.4124 + gn * 0.3576 + bn * 0.1805) / 0.95047;
  const Y = rn * 0.2126 + gn * 0.7152 + bn * 0.0722;
  const Z = (rn * 0.0193 + gn * 0.1192 + bn * 0.9505) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const fx = f(X);
  const fy = f(Y);
  const fz = f(Z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function deltaE(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt(
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  );
}

/**
 * الگوریتم Median Cut:
 * مجموعه پیکسل‌ها را در یک جعبه می‌ریزد و مکرراً جعبه‌ای را که بیشترین
 * بازهٔ رنگی را دارد در امتداد محور بلندتر نصف می‌کند تا به تعداد
 * رنگ هدف برسد. خروجی: رنگ میانگین هر جعبه + تعداد پیکسل‌ها.
 */
function medianCut(
  pixels: Pixel[],
  maxColors: number
): Array<{ color: Pixel; count: number }> {
  if (pixels.length === 0) return [];
  const boxes: Array<{ pixels: Pixel[] }> = [{ pixels }];

  while (boxes.length < maxColors) {
    let bestIdx = -1;
    let bestRange = -1;
    let bestChannel: "r" | "g" | "b" = "r";

    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      if (box.pixels.length < 2) continue;
      let rMin = 255,
        rMax = 0,
        gMin = 255,
        gMax = 0,
        bMin = 255,
        bMax = 0;
      for (const p of box.pixels) {
        if (p.r < rMin) rMin = p.r;
        if (p.r > rMax) rMax = p.r;
        if (p.g < gMin) gMin = p.g;
        if (p.g > gMax) gMax = p.g;
        if (p.b < bMin) bMin = p.b;
        if (p.b > bMax) bMax = p.b;
      }
      const rRange = rMax - rMin;
      const gRange = gMax - gMin;
      const bRange = bMax - bMin;
      const maxRange = Math.max(rRange, gRange, bRange);
      if (maxRange > bestRange) {
        bestRange = maxRange;
        bestIdx = i;
        bestChannel =
          rRange === maxRange ? "r" : gRange === maxRange ? "g" : "b";
      }
    }

    if (bestIdx === -1) break;

    const box = boxes[bestIdx];
    box.pixels.sort((a, b) => a[bestChannel] - b[bestChannel]);
    const mid = Math.floor(box.pixels.length / 2);
    const left = box.pixels.slice(0, mid);
    const right = box.pixels.slice(mid);
    if (left.length === 0 || right.length === 0) break;

    boxes.splice(bestIdx, 1, { pixels: left }, { pixels: right });
  }

  return boxes
    .filter((b) => b.pixels.length > 0)
    .map((box) => {
      let sr = 0,
        sg = 0,
        sb = 0;
      for (const p of box.pixels) {
        sr += p.r;
        sg += p.g;
        sb += p.b;
      }
      const n = box.pixels.length;
      return {
        color: {
          r: Math.round(sr / n),
          g: Math.round(sg / n),
          b: Math.round(sb / n),
        },
        count: n,
      };
    })
    .sort((a, b) => b.count - a.count);
}

/**
 * ادغام رنگ‌های نزدیک با فاصلهٔ ادراکی ΔE.
 * اگر ΔE < threshold باشد، دو رنگ به‌صورت میانگین وزنی (بر اساس تعداد)
 * با هم یکی می‌شوند. ΔE = 12 یعنی تفاوت «قابل توجه اما نه خیلی زیاد».
 */
function mergeSimilar(
  entries: Array<{ color: Pixel; count: number }>,
  threshold: number
): Array<{ color: Pixel; count: number }> {
  const withLab = entries.map((e) => ({
    ...e,
    lab: rgbToLab(e.color.r, e.color.g, e.color.b),
  }));
  const merged: typeof withLab = [];

  for (const e of withLab) {
    let found = false;
    for (const m of merged) {
      if (deltaE(e.lab, m.lab) < threshold) {
        const total = m.count + e.count;
        m.color = {
          r: Math.round((m.color.r * m.count + e.color.r * e.count) / total),
          g: Math.round((m.color.g * m.count + e.color.g * e.count) / total),
          b: Math.round((m.color.b * m.count + e.color.b * e.count) / total),
        };
        m.count = total;
        m.lab = rgbToLab(m.color.r, m.color.g, m.color.b);
        found = true;
        break;
      }
    }
    if (!found) merged.push({ color: { ...e.color }, count: e.count, lab: e.lab });
  }

  return merged.sort((a, b) => b.count - a.count);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * خط لولهٔ کامل استخراج:
 *   resize → pixel sampling → median cut → merge (Lab) → top N
 */
async function extractPaletteFromImage(
  img: HTMLImageElement,
  maxColors: number,
  mergeThreshold: number,
  ignoreTransparent: boolean
): Promise<ExtractedColor[]> {
  // فقط کوچک‌سازی، هرگز بزرگ‌نمایی
  const MAX_DIM = 180;
  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const pixels: Pixel[] = [];
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (ignoreTransparent && a < 128) continue;
    pixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
  }
  if (pixels.length === 0) return [];

  const totalPixels = pixels.length;

  // جعبه‌های بیشتر از هدف تا فضای کافی برای ادغام ادراکی داشته باشیم
  const rawColors = medianCut(pixels, Math.max(maxColors * 3, 24));
  const merged = mergeSimilar(rawColors, mergeThreshold);
  const selected = merged.slice(0, maxColors);

  return selected.map((e) => ({
    hex: rgbToHex(e.color.r, e.color.g, e.color.b),
    count: e.count,
    percentage: (e.count / totalPixels) * 100,
    rgb: e.color,
  }));
}

function ImagePaletteTool() {
  const { addColor, setPaletteColors } = usePalette();
  const { showToast } = useToast();
  const [colors, setColors] = useState<ExtractedColor[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [colorCount, setColorCount] = useState(8);
  const [mergeThreshold, setMergeThreshold] = useState(12);
  const [ignoreTransparent, setIgnoreTransparent] = useState(true);
  const [fileName, setFileName] = useState("");

  async function runExtract(
    imageSrc: string,
    count: number,
    threshold: number,
    ignoreAlpha: boolean
  ) {
    const img = await loadImage(imageSrc);
    const extracted = await extractPaletteFromImage(
      img,
      count,
      threshold,
      ignoreAlpha
    );
    setColors(extracted);
    return extracted;
  }

  async function reextractWith(
    count: number,
    threshold: number,
    ignoreAlpha: boolean
  ) {
    if (!preview) return;
    setBusy(true);
    try {
      const extracted = await runExtract(
        preview,
        count,
        threshold,
        ignoreAlpha
      );
      showToast(`${extracted.length} رنگ استخراج شد`, "success");
    } catch (err) {
      console.error("Re-extract error:", err);
      showToast("تحلیل مجدد ناموفق بود", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setBusy(true);
    setColors([]);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      setPreview(dataUrl);

      const extracted = await runExtract(
        dataUrl,
        colorCount,
        mergeThreshold,
        ignoreTransparent
      );
      showToast(`${extracted.length} رنگ غالب استخراج شد`, "success");
    } catch (err) {
      console.error("Image extraction error:", err);
      showToast("تحلیل تصویر ناموفق بود", "error");
    } finally {
      setBusy(false);
      // اجازه بده کاربر دوباره همان فایل را انتخاب کند
      e.target.value = "";
    }
  }

  function handleColorCountChange(n: number) {
    setColorCount(n);
    if (preview) reextractWith(n, mergeThreshold, ignoreTransparent);
  }

  function handleThresholdChange(t: number) {
    setMergeThreshold(t);
    if (preview) reextractWith(colorCount, t, ignoreTransparent);
  }

  function handleIgnoreChange(v: boolean) {
    setIgnoreTransparent(v);
    if (preview) reextractWith(colorCount, mergeThreshold, v);
  }

  const hexList = useMemo(() => colors.map((c) => c.hex), [colors]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="surface space-y-4 p-5">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line p-8 text-center transition hover:border-blue-400/50">
          <IconImage className="mb-2 h-8 w-8 text-blue-500" />
          <span className="text-sm font-bold text-fg">انتخاب تصویر</span>
          <span className="mt-1 text-xs text-muted">
            PNG، JPG یا WebP — همه پردازش در مرورگر انجام می‌شود
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] text-muted">تعداد رنگ</span>
            <select
              value={colorCount}
              onChange={(e) => handleColorCountChange(Number(e.target.value))}
              className="input-base text-xs"
            >
              {[4, 6, 8, 10, 12, 16].map((n) => (
                <option key={n} value={n}>
                  {n} رنگ
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] text-muted">
              حساسیت ادغام (ΔE)
            </span>
            <select
              value={mergeThreshold}
              onChange={(e) => handleThresholdChange(Number(e.target.value))}
              className="input-base text-xs"
            >
              <option value={5}>دقیق — ΔE 5</option>
              <option value={10}>متوسط — ΔE 10</option>
              <option value={12}>پیش‌فرض — ΔE 12</option>
              <option value={20}>تجمیع بیشتر — ΔE 20</option>
            </select>
          </label>
        </div>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={ignoreTransparent}
            onChange={(e) => handleIgnoreChange(e.target.checked)}
            className="h-4 w-4 accent-blue-500"
          />
          <span className="text-muted">
            نادیده گرفتن پیکسل‌های شفاف (PNG با پس‌زمینهٔ transparent)
          </span>
        </label>

        {preview && (
          <div className="overflow-hidden rounded-2xl border border-line">
            <img
              src={preview}
              alt="پیش‌نمایش"
              className="max-h-72 w-full bg-black/20 object-contain"
            />
          </div>
        )}

        {fileName && (
          <p className="truncate text-[10px] text-subtle" dir="ltr">
            {fileName}
          </p>
        )}
      </div>

      <div className="surface space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-fg">
            رنگ‌های غالب تصویر
          </h2>
          {colors.length > 0 && (
            <span className="chip chip-active text-[10px]">
              {colors.length} رنگ
            </span>
          )}
        </div>

        {busy ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: colorCount }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-line bg-input"
              />
            ))}
          </div>
        ) : colors.length === 0 ? (
          <p className="text-xs leading-6 text-muted">
            یک تصویر انتخاب کن تا رنگ‌های غالب آن استخراج شود. از الگوریتم
            Median Cut با فاصلهٔ ادراکی Lab (ΔE) استفاده می‌شود تا رنگ‌های
            واقعاً شبیه با هم ادغام شوند و رنگ‌های متمایز باقی بمانند.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {colors.map((c) => (
                <div
                  key={c.hex}
                  className="overflow-hidden rounded-2xl border border-line bg-input"
                >
                  <button
                    type="button"
                    onClick={() => {
                      copyText(c.hex);
                      showToast(`کپی شد: ${c.hex}`, "success");
                    }}
                    className="relative block h-24 w-full"
                    style={{ background: c.hex }}
                  >
                    <span className="swatch-shade absolute inset-0" />
                    <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                      {c.percentage.toFixed(1)}%
                    </span>
                  </button>
                  <div className="flex items-center justify-between p-2">
                    <span
                      dir="ltr"
                      className="mono text-[11px] font-bold text-fg"
                    >
                      {c.hex}
                    </span>
                    <button
                      type="button"
                      onClick={() => addColor(c.hex)}
                      className="btn btn-ghost p-1 text-blue-500"
                      aria-label={`افزودن ${c.hex}`}
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaletteColors(hexList)}
              className="btn btn-primary w-full"
            >
              استفاده از این {colors.length} رنگ در پالت من
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const normalized = normalizeHex(value);
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-muted">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-input p-1.5">
        <input
          type="color"
          value={normalized || "#000000"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          dir="ltr"
          className="mono min-w-0 flex-1 bg-transparent px-1 text-sm text-fg outline-none"
        />
      </div>
    </label>
  );
}
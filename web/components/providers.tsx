"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { IconCheck, IconCopy, IconPalette, IconPlus, IconTrash, IconX } from "./icons";
import { hexToRgb, normalizeHex, paletteToCss, paletteToJson, paletteToTailwind } from "@/lib/color";
import { copyText } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";
type ToastItem = { id: number; message: string; tone: ToastTone };
type ToastContextValue = { showToast: (message: string, tone?: ToastTone) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed left-1/2 top-5 z-[100] flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const STORAGE_KEY = "irancolor-palette-v1";
const MAX_PALETTE = 10;

type PaletteContextValue = {
  palette: string[];
  addColor: (hex: string) => void;
  removeColor: (hex: string) => void;
  clearPalette: () => void;
  setPaletteColors: (colors: string[]) => void;
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const PaletteContext = createContext<PaletteContextValue | null>(null);

export function usePalette() {
  const ctx = useContext(PaletteContext);
  if (!ctx) throw new Error("usePalette must be used within PaletteProvider");
  return ctx;
}

export function PaletteProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [palette, setPalette] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const cleaned = arr
            .map((v) => normalizeHex(String(v)))
            .filter(Boolean)
            .slice(0, MAX_PALETTE) as string[];
          setPalette(cleaned);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
    } catch {}
  }, [palette]);

  const addColor = useCallback(
    (hex: string) => {
      const n = normalizeHex(hex);
      if (!n) return showToast("کد رنگ معتبر نیست", "error");
      if (palette.includes(n)) return showToast("این رنگ از قبل در پالت است", "info");
      if (palette.length >= MAX_PALETTE) return showToast("حداکثر ۱۰ رنگ در پالت است", "error");
      setPalette([...palette, n]);
      showToast(`به پالت اضافه شد: ${n}`, "success");
    },
    [palette, showToast]
  );

  const removeColor = useCallback((hex: string) => {
    setPalette((prev) => prev.filter((x) => x !== hex));
  }, []);

  const clearPalette = useCallback(() => {
    setPalette([]);
    showToast("پالت پاک شد", "info");
  }, [showToast]);

  const setPaletteColors = useCallback(
    (colors: string[]) => {
      const cleaned = Array.from(
        new Set(
          colors.map((c) => normalizeHex(String(c))).filter(Boolean) as string[]
        )
      ).slice(0, MAX_PALETTE);
      if (cleaned.length === 0) return showToast("پالت معتبری انتخاب نشده است", "error");
      setPalette(cleaned);
      showToast(`پالت با ${cleaned.length} رنگ جایگزین شد`, "success");
    },
    [showToast]
  );

  return (
    <PaletteContext.Provider
      value={{
        palette,
        addColor,
        removeColor,
        clearPalette,
        setPaletteColors,
        isOpen,
        openDrawer: () => setIsOpen(true),
        closeDrawer: () => setIsOpen(false),
      }}
    >
      {children}
      <PaletteDrawer />
    </PaletteContext.Provider>
  );
}

function PaletteDrawer() {
  const { palette, addColor, removeColor, clearPalette, isOpen, openDrawer, closeDrawer } = usePalette();
  const { showToast } = useToast();
  const [manualHex, setManualHex] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);

  function copyPalette(kind: "css" | "tailwind" | "json") {
    if (palette.length === 0) return showToast("اول چند رنگ به پالت اضافه کن", "info");
    const text =
      kind === "css" ? paletteToCss(palette) : kind === "tailwind" ? paletteToTailwind(palette) : paletteToJson(palette);
    copyText(text);
    showToast("کپی شد", "success");
  }

  function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    if (!manualHex.trim()) return;
    addColor(manualHex);
    setManualHex("");
  }

  return (
    <>
      <button
        type="button"
        onClick={openDrawer}
        aria-label="باز کردن پالت من"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 py-3 text-xs font-bold text-fg shadow-2xl backdrop-blur-xl transition hover:border-line-strong"
      >
        <IconPalette className="h-5 w-5 text-blue-500" />
        <span className="hidden sm:inline">پالت من</span>
        {palette.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-black text-white">
            {palette.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[80]" onClick={closeDrawer}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-elevated shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <div className="flex items-center gap-2">
                <IconPalette className="h-5 w-5 text-blue-500" />
                <h2 className="text-sm font-extrabold text-fg">پالت من</h2>
                <span className="rounded-full bg-input px-2 py-0.5 text-[10px] text-muted">
                  {palette.length}/{MAX_PALETTE}
                </span>
              </div>
              <button type="button" onClick={closeDrawer} className="btn btn-ghost p-2">
                <IconX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <form onSubmit={handleManualSubmit} className="mb-4 flex gap-2">
                <input
                  value={manualHex}
                  onChange={(e) => setManualHex(e.target.value)}
                  dir="ltr"
                  placeholder="#FFAA00"
                  className="input-base mono"
                />
                <button type="submit" className="btn btn-secondary shrink-0">
                  <IconPlus className="h-4 w-4" />
                  افزودن
                </button>
              </form>

              {palette.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line p-6 text-center">
                  <p className="text-sm font-bold text-fg">پالت تو خالی است</p>
                  <p className="mt-1 text-xs text-muted">از صفحه رنگ‌ها یا پالت‌ساز رنگ اضافه کن.</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Link href="/colors" onClick={closeDrawer} className="btn btn-primary">کاوش رنگ‌ها</Link>
                    <Link href="/generator" onClick={closeDrawer} className="btn btn-secondary">پالت‌ساز</Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {palette.map((hex) => {
                    const rgb = hexToRgb(hex);
                    return (
                      <div key={hex} className="flex items-center gap-2.5 rounded-2xl border border-line bg-input p-2">
                        <div className="h-10 w-10 shrink-0 rounded-xl border border-line" style={{ background: hex }} />
                        <div className="min-w-0 flex-1">
                          <div dir="ltr" className="mono text-sm font-bold text-fg">{hex}</div>
                          <div dir="ltr" className="mono text-[10px] text-subtle">
                            {rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : ""}
                          </div>
                        </div>
                        <button type="button" onClick={() => { copyText(hex); showToast("کپی شد", "success"); }} className="btn btn-ghost p-2">
                          <IconCopy className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => removeColor(hex)} className="btn btn-ghost p-2 text-red-400">
                          <IconTrash className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-line p-4">
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => copyPalette("css")} className="btn btn-secondary text-[11px]">کپی CSS</button>
                <button type="button" onClick={() => copyPalette("tailwind")} className="btn btn-secondary text-[11px]">Tailwind</button>
                <button type="button" onClick={() => copyPalette("json")} className="btn btn-secondary text-[11px]">JSON</button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={palette.length === 0}
                  onClick={() => setSaveOpen(true)}
                  className="btn btn-primary flex-1"
                >
                  ذخیره و اشتراک‌گذاری
                </button>
                <button
                  type="button"
                  disabled={palette.length === 0}
                  onClick={clearPalette}
                  className="btn btn-danger px-3"
                >
                  <IconTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {saveOpen && <SavePaletteModal colors={palette} onClose={() => setSaveOpen(false)} />}
    </>
  );
}

export function SavePaletteModal({ colors, onClose }: { colors: string[]; onClose: () => void }) {
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [slug, setSlug] = useState<string | null>(null);

  const shareUrl = slug && typeof window !== "undefined" ? `${window.location.origin}/palettes/${slug}` : "";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return setError("عنوان پالت را وارد کن");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/palettes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          colors,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ذخیره پالت");
      setSlug(data.slug);
      copyText(`${window.location.origin}/palettes/${data.slug}`);
      showToast("پالت ذخیره و لینکش کپی شد", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره پالت");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl border border-line bg-elevated p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-fg">ذخیره و اشتراک‌گذاری پالت</h3>
          <button type="button" onClick={onClose} className="btn btn-ghost p-2">
            <IconX className="h-4 w-4" />
          </button>
        </div>

        {slug ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-200">
              <IconCheck className="h-4 w-4" />
              پالت با موفقیت ذخیره شد و لینکش کپی شد.
            </div>
            <div className="rounded-2xl border border-line bg-input p-3">
              <div className="text-[10px] text-subtle">لینک اشتراک‌گذاری</div>
              <div dir="ltr" className="mono mt-1 break-all text-left text-xs text-blue-500">{shareUrl}</div>
            </div>
            <div className="flex gap-2">
              <Link href={`/palettes/${slug}`} onClick={onClose} className="btn btn-primary flex-1">مشاهده پالت</Link>
              <button type="button" onClick={() => { copyText(shareUrl); showToast("لینک کپی شد", "success"); }} className="btn btn-secondary">کپی لینک</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] text-muted">عنوان پالت *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-base" placeholder="مثلاً: پالت غروب ایرانی" maxLength={80} autoFocus />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-muted">توضیح کوتاه</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input-base resize-none" rows={2} maxLength={300} placeholder="کاربرد یا الهام این پالت..." />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-muted">برچسب‌ها (با کاما)</label>
              <input value={tags} onChange={(e) => setTags(e.target.value)} className="input-base" placeholder="مدرن، فلت، رابط کاربری" />
            </div>
            <div>
              <div className="mb-1 text-[11px] text-muted">رنگ‌ها ({colors.length})</div>
              <div className="flex h-8 overflow-hidden rounded-lg border border-line">
                {colors.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}
              </div>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                {loading ? "در حال ذخیره..." : "ذخیره و ساخت لینک"}
              </button>
              <button type="button" onClick={onClose} className="btn btn-secondary">انصراف</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
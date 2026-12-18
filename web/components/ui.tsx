"use client";

import { useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconCopy, IconHeart, IconPlus, IconSearch } from "./icons";
import { usePalette, useToast } from "./providers";
import { copyText } from "@/lib/utils";

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/colors?q=${encodeURIComponent(query)}` : "/colors");
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-2xl focus-within:border-blue-400/60">
      <span className="pr-2 text-subtle">
        <IconSearch className="h-5 w-5" />
      </span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="نام رنگ، کد HEX یا کلمه کلیدی... مثلاً #FF5733 یا قرمز"
        className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-fg placeholder:text-subtle outline-none"
      />
      <button type="submit" className="btn btn-primary px-4 py-2.5">جستجو</button>
    </form>
  );
}

export function CopyButton({
  text,
  label,
  className = "btn btn-secondary",
  children,
  iconOnly = false,
  ariaLabel,
}: {
  text: string;
  label?: string;
  className?: string;
  children?: ReactNode;
  iconOnly?: boolean;
  ariaLabel?: string;
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  function handle(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    e.preventDefault();
    copyText(text);
    setCopied(true);
    showToast(label ? `${label} کپی شد` : `کپی شد: ${text}`, "success");
    setTimeout(() => setCopied(false), 1400);
  }

  if (iconOnly) {
    return (
      <button type="button" onClick={handle} aria-label={ariaLabel || "کپی"} className={className}>
        {copied ? <IconCheck className="h-4 w-4 text-emerald-500" /> : <IconCopy className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button type="button" onClick={handle} className={className}>
      {copied ? <IconCheck className="h-4 w-4" /> : <IconCopy className="h-4 w-4" />}
      {children ?? (label || "کپی")}
    </button>
  );
}

export function ColorChip({ hex, className = "h-16", showHex = true }: { hex: string; className?: string; showHex?: boolean }) {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() => { copyText(hex); showToast(`کپی شد: ${hex}`, "success"); }}
      className={`group relative overflow-hidden rounded-xl border border-line transition hover:scale-[1.01] ${className}`}
      style={{ background: hex }}
    >
      <span className="swatch-shade pointer-events-none absolute inset-0" />
      {showHex && (
        <span dir="ltr" className="mono absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
          {hex}
        </span>
      )}
    </button>
  );
}

export function CodeBlock({ code, label = "کد", className = "" }: { code: string; label?: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-elevated ${className}`}>
      <div className="flex items-center justify-between border-b border-line bg-input px-3 py-2">
        <span className="text-xs font-bold text-fg">{label}</span>
        <CopyButton text={code} label={label} className="btn btn-secondary px-2.5 py-1 text-[11px]">کپی</CopyButton>
      </div>
      <pre dir="ltr" className="mono max-h-72 overflow-auto p-3 text-left text-[11px] leading-6 text-muted">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function AddToPaletteButton({ hex, className = "btn btn-primary", children }: { hex: string; className?: string; children?: ReactNode }) {
  const { addColor } = usePalette();
  return (
    <button type="button" onClick={() => addColor(hex)} className={className}>
      {children ?? (<><IconPlus className="h-4 w-4" />پالت</>)}
    </button>
  );
}

export function UsePaletteButton({ colors, className = "btn btn-primary", children }: { colors: string[]; className?: string; children?: ReactNode }) {
  const { setPaletteColors } = usePalette();
  return (
    <button type="button" onClick={() => setPaletteColors(colors)} className={className}>
      {children ?? "استفاده از این پالت"}
    </button>
  );
}

export function LikeButton({ slug, initialLikes }: { slug: string; initialLikes: number }) {
  const { showToast } = useToast();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handle() {
    if (liked || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/palettes/${slug}/like`, { method: "POST" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLikes(Number(data.likes ?? likes + 1));
      setLiked(true);
      showToast("پالت لایک شد", "success");
    } catch {
      showToast("خطا در ثبت لایک", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={handle} disabled={loading} className={`btn ${liked ? "btn-primary" : "btn-secondary"}`}>
      <IconHeart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
      {likes.toLocaleString("fa-IR")}
    </button>
  );
}
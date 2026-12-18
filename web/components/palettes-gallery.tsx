"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Palette } from "@/lib/types";
import { PaletteCard } from "./cards";
import { IconSearch, IconWand } from "./icons";

export function PalettesGallery({
  curated,
  userPalettes,
}: {
  curated: Palette[];
  userPalettes: Palette[];
}) {
  const [tab, setTab] = useState<"curated" | "community">(curated.length ? "curated" : "community");
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  const source = tab === "curated" ? curated : userPalettes;

  const allTags = useMemo(() => {
    const set = new Set<string>();
    [...curated, ...userPalettes].forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set).slice(0, 18);
  }, [curated, userPalettes]);

  const filtered = useMemo(() => {
    return source.filter((p) => {
      if (tag && !p.tags.includes(tag)) return false;
      if (q.trim()) {
        const hay = `${p.title} ${p.description} ${p.tags.join(" ")} ${p.colors.join(" ")}`.toLowerCase();
        if (!hay.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [source, q, tag]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-fg">گالری پالت‌های رنگی</h1>
          <p className="mt-1 text-xs text-muted">
            پالت‌های منتخب ایران‌کالر و پالت‌های ساخته‌شده توسط کاربران
          </p>
        </div>
        <Link href="/generator" className="btn btn-primary">
          <IconWand className="h-4 w-4" />
          ساخت پالت جدید
        </Link>
      </div>

      <div className="surface-glass mb-6 space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("curated")}
            className={`btn ${tab === "curated" ? "btn-primary" : "btn-secondary"}`}
          >
            منتخب ایران‌کالر ({curated.length.toLocaleString("fa-IR")})
          </button>
          <button
            type="button"
            onClick={() => setTab("community")}
            className={`btn ${tab === "community" ? "btn-primary" : "btn-secondary"}`}
          >
            پالت‌های کاربران ({userPalettes.length.toLocaleString("fa-IR")})
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-line bg-input px-3">
          <IconSearch className="h-4 w-4 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجو در عنوان، برچسب یا کد رنگ..."
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-fg placeholder:text-subtle outline-none"
          />
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setTag("")} className={`chip ${!tag ? "chip-active" : ""}`}>همه</button>
            {allTags.map((t) => (
              <button key={t} type="button" onClick={() => setTag(tag === t ? "" : t)} className={`chip ${tag === t ? "chip-active" : ""}`}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="surface p-12 text-center">
          <p className="text-sm font-bold text-fg">
            {tab === "community" && userPalettes.length === 0
              ? "هنوز پالتی توسط کاربران ذخیره نشده است."
              : "پالتی با این فیلترها پیدا نشد."}
          </p>
          <Link href="/generator" className="btn btn-primary mt-4 text-xs">اولین پالت خود را بساز</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => <PaletteCard key={p.slug} palette={p} />)}
        </div>
      )}
    </div>
  );
}
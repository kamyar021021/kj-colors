"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColorItem } from "@/lib/types";
import { COLOR_FAMILIES, COLOR_TONES, SORT_OPTIONS, type SortKey } from "@/lib/constants";
import { ColorCard } from "./cards";
import { IconSearch, IconShuffle, IconX } from "./icons";

type Initial = { q: string; family: string; tone: string; sort: string; page: number };

export function ColorsExplorer({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [family, setFamily] = useState(initial.family);
  const [tone, setTone] = useState(initial.tone);
  const [sort, setSort] = useState<SortKey>((initial.sort as SortKey) || "default");
  const [page, setPage] = useState(initial.page);

  const [items, setItems] = useState<ColorItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "48", sort });
      if (q.trim()) params.set("q", q.trim());
      if (family) params.set("family", family);
      if (tone) params.set("tone", tone);
      const res = await fetch(`/api/colors?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [q, family, tone, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / 48));
  const hasFilters = Boolean(q.trim() || family || tone || sort !== "default");

  function resetAll() {
    setQ("");
    setFamily("");
    setTone("");
    setSort("default");
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-fg">کاوش رنگ‌ها</h1>
          <p className="mt-1 text-xs text-muted">
            {loading ? "در حال بارگذاری..." : `${total.toLocaleString("fa-IR")} رنگ پیدا شد`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as SortKey); setPage(1); }}
            className="input-base w-auto text-xs"
          >
            {SORT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          {hasFilters && (
            <button type="button" onClick={resetAll} className="btn btn-danger text-xs">
              <IconX className="h-3.5 w-3.5" />پاک کردن فیلترها
            </button>
          )}
        </div>
      </div>

      <section className="surface-glass mb-6 space-y-4 p-4">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-input px-3">
          <IconSearch className="h-4 w-4 text-subtle" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="جستجوی نام رنگ، HEX، کلمات کلیدی، احساس..."
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-fg placeholder:text-subtle outline-none"
          />
        </div>

        <div>
          <div className="mb-2 text-[11px] font-bold text-muted">خانواده رنگی</div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => { setFamily(""); setPage(1); }} className={`chip ${!family ? "chip-active" : ""}`}>
              همه
            </button>
            {COLOR_FAMILIES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => { setFamily(family === f.id ? "" : f.id); setPage(1); }}
                className={`chip ${family === f.id ? "chip-active" : ""}`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 text-[11px] font-bold text-muted">حالت و تون</div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => { setTone(""); setPage(1); }} className={`chip ${!tone ? "chip-active" : ""}`}>
              همه
            </button>
            {COLOR_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => { setTone(tone === t.id ? "" : t.id); setPage(1); }}
                className={`chip ${tone === t.id ? "chip-active" : ""}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl border border-line bg-surface" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface p-12 text-center">
          <IconShuffle className="mx-auto mb-3 h-8 w-8 text-subtle" />
          <p className="text-sm font-bold text-fg">رنگی با این فیلترها پیدا نشد</p>
          <button type="button" onClick={resetAll} className="btn btn-primary mt-4 text-xs">نمایش همه رنگ‌ها</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((c) => <ColorCard key={c.id} color={c} />)}
        </div>
      )}

      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className="btn btn-secondary"
        >
          قبلی
        </button>
        <span className="text-xs text-muted">
          صفحه {page.toLocaleString("fa-IR")} از {totalPages.toLocaleString("fa-IR")}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => { setPage((p) => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className="btn btn-secondary"
        >
          بعدی
        </button>
      </div>
    </div>
  );
}
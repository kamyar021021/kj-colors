import Link from "next/link";
import type { ColorItem } from "@/lib/types";
import { AI_MOODS, COLOR_FAMILIES, CURATED_PALETTES } from "@/lib/constants";
import { getRandomColors, getTotalColors } from "@/lib/data";
import { ColorTile, PaletteCard } from "@/components/cards";
import { HeroSearch } from "@/components/ui";
import {
  IconChevronLeft,
  IconCode,
  IconContrast,
  IconImage,
  IconSparkles,
  IconWand,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let total = 100000;
  let randomColors: ColorItem[] = [];

  try {
    const [count, colors] = await Promise.all([
      getTotalColors(),
      getRandomColors(12),
    ]);
    total = count;
    randomColors = colors;
  } catch (err) {
    console.error("Home data error:", err);
  }

  const featured = CURATED_PALETTES.slice(0, 4);

  const tools = [
    {
      title: "بررسی کنتراست WCAG",
      desc: "خوانایی متن و پس‌زمینه را با استانداردهای AA و AAA بسنج.",
      href: "/tools",
      icon: IconContrast,
      color: "text-blue-300",
    },
    {
      title: "تبدیل‌گر رنگ",
      desc: "HEX، RGB، HSL و CMYK را زنده تبدیل و کپی کن.",
      href: "/tools",
      icon: IconCode,
      color: "text-fuchsia-300",
    },
    {
      title: "استخراج پالت از عکس",
      desc: "از هر تصویر، ۶ رنگ غالب را در مرورگر استخراج کن.",
      href: "/tools",
      icon: IconImage,
      color: "text-emerald-300",
    },
  ];

  const stats = [
    { v: total.toLocaleString("fa-IR"), l: "رنگ در بانک" },
    { v: CURATED_PALETTES.length.toLocaleString("fa-IR"), l: "پالت منتخب" },
    { v: "۳", l: "ابزار حرفه‌ای" },
    { v: "۱۰۰٪", l: "رایگان" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-orb -top-24 left-1/4 h-72 w-72 bg-blue-500" />
        <div className="hero-orb right-10 top-10 h-64 w-64 bg-fuchsia-500" />
        <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-14 text-center sm:pt-20">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-300">
            <IconSparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            مرجع انواع رنگ برای طراحان و توسعه‌دهندگان
            ایرانی
          </div>

          <h1 className="text-balance text-3xl font-black leading-tight sm:text-5xl">
            رنگ‌ها را کشف کن،{" "}
            <span className="text-brand-gradient">پالت بساز</span>، الهام بگیر
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-[13px]">
            بانک رنگی ایران‌کالر همراه با ابزارهای کنتراست، تبدیل رنگ،
            استخراج پالت از عکس و پالت‌ساز حرفه‌ای — همه در یک‌جا و رایگان.
          </p>

          <div className="mx-auto mt-7 max-w-2xl">
            <HeroSearch />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500">
            <span>جستجوهای پرطرفدار:</span>
            {["قرمز", "آبی نفتی", "طلایی", "نئون", "پاستل"].map((term) => (
              <Link
                key={term}
                href={`/colors?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-white/10 px-2.5 py-1 transition hover:border-blue-400/40 hover:text-blue-300"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/colors" className="btn btn-primary px-5 py-3">
              کاوش رنگ‌ها
              <IconChevronLeft className="h-4 w-4" />
            </Link>
            <Link href="/generator" className="btn btn-secondary px-5 py-3">
              <IconWand className="h-4 w-4" />
              پالت‌ساز حرفه‌ای
            </Link>
            <Link href="/palettes" className="btn btn-ghost px-4 py-3">
              پالت‌های الهام‌بخش
            </Link>
          </div>

          <div className="mx-auto mt-9 grid max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.l}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-3"
              >
                <div className="text-base font-black text-slate-100">{s.v}</div>
                <div className="mt-1 text-[10px] text-slate-500">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Families */}
      <section className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-extrabold">
              کاوش بر اساس خانواده رنگی
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              از قرمز آتشین تا خاکستری مینیمال
            </p>
          </div>
          <Link
            href="/colors"
            className="text-xs text-blue-300 hover:text-blue-200"
          >
            همه رنگ‌ها ←
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
          {COLOR_FAMILIES.map((f) => (
            <Link
              key={f.id}
              href={`/colors?family=${f.id}`}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-2 py-3 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
            >
              <span
                className="h-10 w-10 rounded-full border border-white/20 shadow-lg transition group-hover:scale-110"
                style={{ background: f.color }}
              />
              <span className="text-[11px] font-bold text-slate-300">
                {f.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured palettes */}
      <section className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-extrabold">
              پالت‌های منتخب ایران‌کالر
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              پالت‌های دست‌چین‌شده برای شروع سریع
            </p>
          </div>
          <Link
            href="/palettes"
            className="text-xs text-blue-300 hover:text-blue-200"
          >
            مشاهده همه پالت‌ها ←
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {featured.map((p) => (
            <PaletteCard key={p.slug} palette={p} />
          ))}
        </div>
      </section>

      {/* Random colors */}
      {randomColors.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-extrabold">
                رنگ‌های تصادفی از بانک داده
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                هر بار چند رنگ تازه از ۱۰۰ هزار رنگ
              </p>
            </div>
            <Link
              href="/colors"
              className="text-xs text-blue-300 hover:text-blue-200"
            >
              کاوش کامل ←
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {randomColors.map((c) => (
              <ColorTile key={c.id} color={c} />
            ))}
          </div>
        </section>
      )}

      {/* Tools preview */}
      <section className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="mb-4">
          <h2 className="text-lg font-extrabold">جعبه‌ابزار رنگ</h2>
          <p className="mt-1 text-xs text-slate-400">
            ابزارهای کاربردی برای طراحان و توسعه‌دهندگان
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.title}
                href={tool.href}
                className="panel group p-5 transition hover:-translate-y-0.5 hover:border-white/20"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.05]">
                  <Icon className={`h-5 w-5 ${tool.color}`} />
                </div>
                <h3 className="text-sm font-extrabold text-slate-100">
                  {tool.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-slate-400">
                  {tool.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-blue-300">
                  باز کردن ابزار
                  <IconChevronLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* AI banner */}
      <section className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11141c] p-6 sm:p-10">
          <div className="hero-orb -right-10 -top-16 h-56 w-56 bg-fuchsia-500" />
          <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <span className="chip chip-active">استودیو پالت</span>
              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                تولید پالت رنگی با{" "}
                <span className="text-brand-gradient">
                  الگوریتم‌های هوشمند رنگ
                </span>
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/ai" className="btn btn-primary px-5 py-3">
                  رفتن به استودیو پالت
                </Link>
                <Link href="/generator" className="btn btn-secondary px-4 py-3">
                  پالت‌ساز دستی
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {AI_MOODS.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                >
                  <div className="text-xs font-bold text-slate-200">
                    {m.label}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500">
                    {m.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

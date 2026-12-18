"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/constants";
import { usePalette } from "./providers";
import { ThemeToggle } from "./theme-provider";
import { IconMenu, IconPalette, IconX } from "./icons";

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/colors") {
    return pathname.startsWith("/colors");
  }
  if (href === "/palettes") return pathname.startsWith("/palettes");
  return pathname.startsWith(href);
}

export function BrandLogo({
  className = "",
  showSuffix = false,
}: {
  className?: string;
  showSuffix?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="kj-colors"
      className={`inline-flex items-center ${className}`}
    >
      <span
        dir="ltr"
        className="text-2xl font-black leading-none tracking-tight"
      >
        <span className="text-brand-gradient">kj</span>
        {showSuffix && <span className="text-fg">-colors</span>}
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { palette, openDrawer } = usePalette();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* اکشن‌ها — در RTL اولین فرزند = لبهٔ راست */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={openDrawer}
              className="btn btn-secondary px-3 py-2"
              aria-label="باز کردن پالت من"
            >
              <IconPalette className="h-4 w-4 text-blue-500" />
              <span className="hidden sm:inline">پالت من</span>
              {palette.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-black text-white">
                  {palette.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="منوی موبایل"
              className="rounded-xl border border-line bg-input p-2.5 text-fg lg:hidden"
            >
              {mobileOpen ? (
                <IconX className="h-5 w-5" />
              ) : (
                <IconMenu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* منو — وسط */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-input text-fg border border-line"
                      : "text-muted hover:bg-input hover:text-fg"
                  }`}
                >
                  {link.label}
                  {"badge" in link && link.badge && (
                    <span className="mr-1 rounded-full bg-fuchsia-500/15 px-1.5 py-0.5 text-[9px] text-fuchsia-500">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* لوگو — در RTL آخرین فرزند = لبهٔ چپ (سمت چپ منو) */}
          <BrandLogo showSuffix />
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-elevated/95 backdrop-blur-xl lg:hidden">
          <nav className="mx-auto flex max-w-md flex-col gap-1 p-4">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-bold transition ${
                    active
                      ? "bg-input text-fg border border-line"
                      : "text-muted hover:bg-input hover:text-fg"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-elevated">
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo showSuffix />
          <p className="mt-3 max-w-sm text-xs leading-6 text-muted">
            مرجع انواع رنگ، پالت‌ساز حرفه‌ای، ابزارهای کنتراست و استخراج رنگ از
            تصویر؛ ساخته‌شده برای طراحان و توسعه‌دهندگان ایرانی.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-fg">دسترسی سریع</h4>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li>
              <Link href="/colors" className="hover:text-blue-500">
                کاوش رنگ‌ها
              </Link>
            </li>
            <li>
              <Link href="/palettes" className="hover:text-blue-500">
                گالری پالت‌ها
              </Link>
            </li>
            <li>
              <Link href="/generator" className="hover:text-blue-500">
                پالت‌ساز حرفه‌ای
              </Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-blue-500">
                جعبه‌ابزار رنگ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-fg">
            هوش مصنوعی و ابزارها
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li>
              <Link href="/ai" className="hover:text-blue-500">
                موتور هوشمند پالت
              </Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-blue-500">
                بررسی کنتراست WCAG
              </Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-blue-500">
                استخراج پالت از عکس
              </Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-blue-500">
                تبدیل‌گر رنگ
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-4 py-4 text-center text-[10px] text-subtle">
        © ۲۰۲۶ kj-colors — ساخته‌شده برای طراحان ایرانی
      </div>
    </footer>
  );
}
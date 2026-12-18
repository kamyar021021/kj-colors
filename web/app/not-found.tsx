import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="text-7xl font-black text-brand-gradient">۴۰۴</div>
      <h1 className="mt-4 text-lg font-extrabold text-fg">این صفحه پیدا نشد</h1>
      <p className="mt-2 text-xs leading-6 text-muted">
        ممکن است آدرس را اشتباه وارد کرده باشید یا این رنگ/پالت در دیتابیس وجود نداشته باشد.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-primary">صفحه اصلی</Link>
        <Link href="/colors" className="btn btn-secondary">کاوش رنگ‌ها</Link>
        <Link href="/palettes" className="btn btn-secondary">گالری پالت‌ها</Link>
      </div>
    </div>
  );
}
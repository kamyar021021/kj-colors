import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider, PaletteProvider } from "@/components/providers";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import Script from "next/script";

export const metadata: Metadata = {
  title: {
    default: "kj-colors | مرجع رنگ و پالت رنگی",
    template: "%s | kj-colors",
  },
  description:
    "مرجع ۱۰۰ هزار رنگ، پالت‌ساز حرفه‌ای، ابزارهای کنتراست و استخراج رنگ از تصویر برای طراحان و توسعه‌دهندگان ایرانی.",
};

export const viewport: Viewport = {
  themeColor: "#090b10",
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('kj-colors-theme');
    var theme = (saved === 'light' || saved === 'dark') ? saved : 'dark';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <ToastProvider>
            <PaletteProvider>
              <SiteHeader />
              <main className="min-h-[70vh]">{children}</main>
              <SiteFooter />
            </PaletteProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

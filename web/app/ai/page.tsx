import type { Metadata } from "next";
import { AiPaletteStudio } from "@/components/ai-palette-studio";
import { IconSparkles } from "@/components/icons";

export const metadata: Metadata = { title: "پالت هوشمند" };

export default function AiPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="chip chip-active mx-auto">
          <IconSparkles className="h-3.5 w-3.5" />
          استودیو تولید پالت
        </span>
        <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
          تولید پالت رنگی بر اساس{" "}
          <span className="text-brand-gradient">تئوری رنگ</span>
        </h1>
      </div>

      <div id="demo" className="mt-10">
        <AiPaletteStudio />
      </div>
    </div>
  );
}
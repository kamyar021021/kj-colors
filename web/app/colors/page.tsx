import type { Metadata } from "next";
import { ColorsExplorer } from "@/components/colors-explorer";

export const metadata: Metadata = { title: "کاوش رنگ‌ها" };

export default async function ColorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const get = (k: string) => (Array.isArray(sp[k]) ? String(sp[k]?.[0] ?? "") : String(sp[k] ?? ""));

  return (
    <ColorsExplorer
      initial={{
        q: get("q"),
        family: get("family"),
        tone: get("tone"),
        sort: get("sort") || "default",
        page: Math.max(1, parseInt(get("page") || "1", 10) || 1),
      }}
    />
  );
}
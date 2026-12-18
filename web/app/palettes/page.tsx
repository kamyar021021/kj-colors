import type { Metadata } from "next";
import { CURATED_PALETTES } from "@/lib/constants";
import { listPalettes } from "@/lib/data";
import { PalettesGallery } from "@/components/palettes-gallery";

export const metadata: Metadata = { title: "گالری پالت‌ها" };
export const dynamic = "force-dynamic";

export default async function PalettesPage() {
  let userPalettes: Awaited<ReturnType<typeof listPalettes>> = [];
  try {
    userPalettes = await listPalettes(48);
  } catch (err) {
    console.error("Palettes page error:", err);
  }

  return <PalettesGallery curated={CURATED_PALETTES} userPalettes={userPalettes} />;
}
import type { Metadata } from "next";
import { ToolsWorkbench } from "@/components/tools-workbench";

export const metadata: Metadata = { title: "جعبه‌ابزار رنگ" };

export default function ToolsPage() {
  return <ToolsWorkbench />;
}
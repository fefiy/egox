import { Droplets, Recycle, Sprout, Sun, Trees, type LucideIcon } from "lucide-react";
import type { ProjectCategory } from "@/lib/types";

/** Category look (PLAN.md §3): tinted background + dark text for badges, solid colour for icons and markers. */
export const CATEGORY_STYLE: Record<ProjectCategory, { icon: LucideIcon; tint: string; color: string; hex: string }> = {
  reforestation: { icon: Trees, tint: "bg-mint-100", color: "text-forest-600", hex: "#2c6a48" },
  agroforestry: { icon: Sprout, tint: "bg-olive-100", color: "text-olive-600", hex: "#6b8e23" },
  water: { icon: Droplets, tint: "bg-sky-100", color: "text-sky-600", hex: "#2471a3" },
  energy: { icon: Sun, tint: "bg-amber-100", color: "text-amber-500", hex: "#d9a441" },
  waste: { icon: Recycle, tint: "bg-soil-100", color: "text-soil-600", hex: "#a8572f" },
};

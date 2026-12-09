import { CircleAlert, HeartPulse, RefreshCw, TriangleAlert, type LucideIcon } from "lucide-react";
import type { TreeHealth } from "@/lib/types";

const HEALTH: Record<TreeHealth, { label: string; icon: LucideIcon; className: string }> = {
  healthy: { label: "Healthy", icon: HeartPulse, className: "bg-mint-100 text-forest-800" },
  stressed: { label: "Stressed", icon: TriangleAlert, className: "bg-soil-100 text-soil-800" },
  critical: { label: "Critical", icon: CircleAlert, className: "bg-red-50 text-danger-700" },
  replaced: { label: "Replaced", icon: RefreshCw, className: "bg-stone-200 text-ink-900" },
};

type HealthBadgeProps = {
  health: TreeHealth;
  size?: "md" | "lg";
};

/** Observed tree health. Always icon + text, so it reads without color. */
export function HealthBadge({ health, size = "md" }: HealthBadgeProps) {
  const { label, icon: Icon, className } = HEALTH[health];
  const sizing = size === "lg" ? "px-3 py-1.5 text-base" : "px-2.5 py-1 text-sm";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${sizing} ${className}`}>
      <Icon aria-hidden="true" className={size === "lg" ? "size-5" : "size-4"} />
      {label}
    </span>
  );
}

export function healthLabel(health: TreeHealth): string {
  return HEALTH[health].label;
}

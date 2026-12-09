import { Activity, CircleCheck, CirclePause, Clock } from "lucide-react";
import { PROJECT_STATUS_LABEL } from "@/lib/constants";
import type { ProjectStatus } from "@/lib/types";

const STYLE: Record<ProjectStatus, { icon: typeof Clock; className: string }> = {
  planned: { icon: Clock, className: "bg-stone-200 text-ink-900" },
  active: { icon: Activity, className: "bg-mint-100 text-forest-800" },
  paused: { icon: CirclePause, className: "bg-soil-100 text-soil-800" },
  completed: { icon: CircleCheck, className: "bg-forest-600 text-white" },
};

/** Project status: always icon + text, never colour alone. */
export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { icon: Icon, className } = STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${className}`}>
      <Icon aria-hidden="true" className="size-4" />
      {PROJECT_STATUS_LABEL[status]}
    </span>
  );
}

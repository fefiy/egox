import { useId } from "react";
import { formatDate, formatMonthYear } from "@/lib/format";
import type { MonitoringCheck } from "@/lib/types";

/** Plain-language summary, also used as the chart's accessible name. */
export function growthSummary(points: { checked_on: string; height_cm: number }[]): string {
  const first = points[0];
  const last = points[points.length - 1];
  const span = `between ${formatDate(first.checked_on)} and ${formatDate(last.checked_on)}`;
  if (last.height_cm > first.height_cm) {
    return `Grew from ${first.height_cm} cm to ${last.height_cm} cm ${span}.`;
  }
  if (last.height_cm < first.height_cm) {
    return `Height went from ${first.height_cm} cm to ${last.height_cm} cm ${span}.`;
  }
  return `Height stayed at ${last.height_cm} cm ${span}.`;
}

type GrowthSparklineProps = {
  /** Newest first (as getTreeProfile returns them); checks without a height are skipped. */
  checks: MonitoringCheck[];
};

/** One point per day: the newest check with a height on that day, oldest day first. */
function dailyHeights(checks: MonitoringCheck[]): { checked_on: string; height_cm: number }[] {
  const byDay = new Map<string, number>();
  for (const c of checks) {
    if (c.height_cm !== null && !byDay.has(c.checked_on)) byDay.set(c.checked_on, c.height_cm);
  }
  return [...byDay]
    .map(([checked_on, height_cm]) => ({ checked_on, height_cm }))
    .sort((a, b) => a.checked_on.localeCompare(b.checked_on));
}

/**
 * Height over time as a small line chart (a line, because the question is "how has it changed?").
 * Exact values stay available in the monitoring history list below it. Renders nothing with fewer than 2 heights.
 */
export function GrowthSparkline({ checks }: GrowthSparklineProps) {
  const summaryId = useId();
  const points = dailyHeights(checks);

  if (points.length < 2) return null;

  const width = 320;
  const height = 150;
  const pad = { top: 12, right: 12, bottom: 26, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const times = points.map((p) => Date.parse(`${p.checked_on}T00:00:00Z`));
  const minT = Math.min(...times);
  const spanT = Math.max(...times) - minT || 1;
  const maxH = Math.max(...points.map((p) => p.height_cm));
  const topH = Math.max(10, Math.ceil(maxH / 10) * 10); // y axis starts at 0 so growth isn't exaggerated

  const x = (t: number) => pad.left + ((t - minT) / spanT) * innerW;
  const y = (h: number) => pad.top + innerH - (h / topH) * innerH;
  const coords = points.map((p, i) => ({ ...p, cx: x(times[i]), cy: y(p.height_cm) }));
  const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(" ");

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby={summaryId}
        className="h-auto w-full max-w-md text-stone-600"
      >
        {/* Gridlines + y labels at 0, half and top. */}
        {[0, topH / 2, topH].map((h) => (
          <g key={h}>
            <line x1={pad.left} x2={width - pad.right} y1={y(h)} y2={y(h)} stroke="#dce5df" strokeWidth="1" />
            <text x={pad.left - 8} y={y(h) + 4} textAnchor="end" fontSize="11" fill="currentColor">
              {h} cm
            </text>
          </g>
        ))}
        <text x={pad.left} y={height - 6} fontSize="11" fill="currentColor">
          {formatMonthYear(points[0].checked_on)}
        </text>
        <text x={width - pad.right} y={height - 6} textAnchor="end" fontSize="11" fill="currentColor">
          {formatMonthYear(points[points.length - 1].checked_on)}
        </text>

        <path d={path} fill="none" stroke="#3d8056" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {coords.map((c) => (
          <circle key={c.checked_on} cx={c.cx} cy={c.cy} r="4" fill="#2c6a48" stroke="#ffffff" strokeWidth="2" />
        ))}
      </svg>
      <figcaption id={summaryId} className="mt-2 text-sm text-stone-600">
        {growthSummary(points)}
      </figcaption>
    </figure>
  );
}

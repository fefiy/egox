const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * "2025-07-08" → "8 Jul 2025". Built by hand rather than with Intl: en-GB output varies by
 * runtime ("Sept" vs "Sep", "08" vs "8"), and the server and browser must render identical text.
 * Dates are calendar days, so read them in UTC to avoid off-by-one shifts.
 */
export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** "2025-07-08" → "Jul 2025" (chart axis labels). */
export function formatMonthYear(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

const numberFormatter = new Intl.NumberFormat("en-US");

/** 1850 → "1,850". */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

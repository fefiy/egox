const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "2025-07-12" → "12 Jul 2025". Dates are calendar days, so format in UTC to avoid off-by-one shifts. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

const numberFormatter = new Intl.NumberFormat("en-US");

/** 1850 → "1,850". */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

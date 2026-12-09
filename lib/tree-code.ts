/**
 * Tree codes look like EGX-TR-0001. People type them loosely ("egx-tr-1", "EGX TR 0001", "1"),
 * so normalise before looking one up. Returns null when the input can't be a tree code.
 */
export function normalizeTreeCode(input: string): string | null {
  const cleaned = input.trim().toUpperCase().replace(/[\s_]+/g, "-");
  const match = cleaned.match(/^(?:EGX-?TR-?)?(\d{1,4})$/);
  if (!match) return null;
  return `EGX-TR-${match[1].padStart(4, "0")}`;
}

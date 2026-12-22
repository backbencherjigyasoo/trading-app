/**
 * Turns what the user typed into a number. Anything that isn't a plain number
 * (empty, letters, "1e3") gives NaN, which the order rules reject.
 */
export function parseQuantity(text: string): number {
  const trimmed = text.trim();
  return /^-?\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : NaN;
}

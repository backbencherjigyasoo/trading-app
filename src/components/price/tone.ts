/** Text colour for a gain (green), a loss (red) or no change. */
export function toneClass(amount: number): string {
  if (amount > 0) return "text-green-700";
  if (amount < 0) return "text-red-700";
  return "text-zinc-600";
}

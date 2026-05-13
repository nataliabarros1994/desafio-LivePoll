/**
 * Returns a value's share of the total, rounded to a sensible precision.
 * Returns 0 when `total <= 0` to avoid divide-by-zero NaNs in the UI.
 */
export function calculatePercentage(value: number, total: number, fractionDigits = 1): number {
  if (total <= 0) return 0;
  const ratio = (value / total) * 100;
  return Number(ratio.toFixed(fractionDigits));
}

export function formatPercentage(value: number, total: number, fractionDigits = 1): string {
  return `${calculatePercentage(value, total, fractionDigits)}%`;
}

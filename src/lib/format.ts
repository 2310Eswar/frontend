export function inr(n: number | string | undefined | null): string {
  const v = Number(n ?? 0);
  if (!isFinite(v)) return "₹0";
  return "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
export function pct(a: number, b: number): number {
  if (!b || b <= 0) return 0;
  return Math.max(0, Math.round(((b - a) / b) * 100));
}

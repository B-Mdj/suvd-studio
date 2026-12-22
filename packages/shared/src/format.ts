const mntFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** 45000 -> "₮45,000" */
export function formatMNT(amount: number): string {
  return `₮${mntFormat.format(amount)}`;
}
